import { contextBridge, ipcRenderer } from 'electron'
import { APP_VERSION_CHANNEL, type DesktopApi } from '../shared/desktop-api'

const desktopApi: DesktopApi = {
  async getAppVersion() {
    const version: unknown = await ipcRenderer.invoke(APP_VERSION_CHANNEL)
    if (typeof version !== 'string') {
      throw new TypeError('Invalid app version from the main process')
    }
    return version
  }
}

contextBridge.exposeInMainWorld('aside', desktopApi)
