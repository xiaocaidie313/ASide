export const APP_VERSION_CHANNEL = 'app:get-version'

export interface DesktopApi {
  getAppVersion(): Promise<string>
}
