import { useState } from 'react'
import { MonitorCheckIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function App(): React.JSX.Element {
  const [isChecking, setIsChecking] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState('')

  async function handleCheckConnection(): Promise<void> {
    setIsChecking(true)
    setConnectionStatus('')
    try {
      const version = await window.aside.getAppVersion()
      setConnectionStatus(`连接正常 · v${version}`)
    } catch (error) {
      console.error('Desktop connection check failed', error)
      setConnectionStatus('连接失败，请重试。')
    } finally {
      setIsChecking(false)
    }
  }

  return (
    <main className="grid min-h-screen place-items-center p-6">
      <section className="flex flex-col items-center gap-4 text-center">
        <h1 className="text-2xl font-semibold">Aside</h1>
        <Button
          type="button"
          variant="outline"
          disabled={isChecking}
          onClick={handleCheckConnection}
        >
          <MonitorCheckIcon aria-hidden="true" data-icon="inline-start" />
          {isChecking ? '正在检查…' : '检查桌面连接'}
        </Button>
        <p className="min-h-5 text-sm text-muted-foreground" role="status">
          {connectionStatus}
        </p>
      </section>
    </main>
  )
}
