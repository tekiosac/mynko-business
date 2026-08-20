import { createContext, useContext } from 'react'

// Contexto y hook separados del componente Provider para cumplir la regla
// react-refresh/only-export-components (un archivo .jsx solo exporta componentes).
export const InventoryContext = createContext(null)

export function useInventory() {
  return useContext(InventoryContext)
}
