import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { app, BrowserWindow, ipcMain, session } from 'electron'
import { APP_VERSION_CHANNEL } from '../shared/desktop-api'

async function createWindow(): Promise<void> {
  const indexFile = join(import.meta.dirname, '../renderer/index.html')
  const devServerUrl = app.isPackaged ? undefined : process.env.ELECTRON_RENDERER_URL
  const rendererUrl = new URL(devServerUrl ?? pathToFileURL(indexFile).href).href

  const window = new BrowserWindow({
    width: 760,
    height: 480,
    minWidth: 380,
    minHeight: 300,
    title: 'Aside',
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(import.meta.dirname, '../preload/index.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true
    }
  })
  const { webContents } = window

  webContents.on('will-frame-navigate', (event) => event.preventDefault())
  webContents.on('will-redirect', (event) => event.preventDefault())
  webContents.setWindowOpenHandler(() => ({ action: 'deny' }))

  ipcMain.handle(APP_VERSION_CHANNEL, (event, ...args: unknown[]) => {
    const frame = event.senderFrame
    if (
      !frame ||
      event.sender !== webContents ||
      frame !== webContents.mainFrame ||
      frame.url !== rendererUrl
    ) {
      throw new Error('Untrusted desktop API caller')
    }
    if (args.length !== 0) {
      throw new Error('The app version request takes no arguments')
    }
    return app.getVersion()
  })

  window.once('closed', () => ipcMain.removeHandler(APP_VERSION_CHANNEL))
  window.once('ready-to-show', () => window.show())
  await window.loadURL(rendererUrl)
}

function handleWindowError(error: unknown): void {
  console.error('Failed to load the Aside window', error)
  app.quit()
}

app
  .whenReady()
  .then(async () => {
    session.defaultSession.setPermissionCheckHandler(() => false)
    session.defaultSession.setPermissionRequestHandler((_contents, _permission, callback) => {
      callback(false)
    })

    await createWindow()
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        void createWindow().catch(handleWindowError)
      }
    })
  })
  .catch(handleWindowError)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
