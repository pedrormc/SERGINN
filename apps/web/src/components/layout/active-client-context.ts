import { createContext, useContext } from 'react'

interface ActiveClientCtx {
  activeClientId: string | null
  setActiveClientId: (id: string | null) => void
}

export const ActiveClientContext = createContext<ActiveClientCtx>({
  activeClientId: null,
  setActiveClientId: () => {},
})

export function useActiveClient() {
  return useContext(ActiveClientContext)
}
