import { createContext, useContext } from 'react'

// Contexto y hook separados del componente Provider para cumplir la regla
// react-refresh/only-export-components (un archivo .jsx solo exporta componentes).
export const FinanceContext = createContext(null)

export function useFinance() {
  return useContext(FinanceContext)
}
