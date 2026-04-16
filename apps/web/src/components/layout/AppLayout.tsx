import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { ActiveClientContext } from './active-client-context'

export function AppLayout() {
  const [activeClientId, setActiveClientId] = useState<string | null>(null)

  return (
    <ActiveClientContext.Provider value={{ activeClientId, setActiveClientId }}>
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <main className="flex-1 flex flex-col overflow-hidden">
          <Topbar activeClientId={activeClientId} onClientChange={setActiveClientId} />
          <div className="flex-1 overflow-y-auto p-6 bg-background">
            <Outlet />
          </div>
        </main>
      </div>
    </ActiveClientContext.Provider>
  )
}
