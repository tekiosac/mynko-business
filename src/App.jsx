import { Routes, Route, Navigate } from 'react-router-dom'
import { FinanceProvider } from './context/FinanceContext'
import { InventoryProvider } from './context/InventoryContext'
import Layout from './components/Layout'
import Analysis from './pages/Analysis'
import Transactions from './pages/Transactions'
import FinancialStatement from './pages/FinancialStatement'
import Invoices from './pages/Invoices'
import Contacts from './pages/Contacts'
import InventoryCatalog from './pages/inventory/InventoryCatalog'
import InventoryMovements from './pages/inventory/InventoryMovements'
import InventoryReplenishment from './pages/inventory/InventoryReplenishment'
import InventoryAnalytics from './pages/inventory/InventoryAnalytics'

export default function App() {
  return (
    <FinanceProvider>
      <InventoryProvider>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Navigate to="/analysis" replace />} />
            <Route path="analysis" element={<Analysis />} />
            <Route path="dashboard" element={<Navigate to="/analysis" replace />} />
            <Route path="transactions" element={<Transactions />} />
            <Route path="financial-statement" element={<FinancialStatement />} />
            <Route path="accounts" element={<Navigate to="/financial-statement" replace />} />
            <Route path="invoices" element={<Invoices />} />
            <Route path="inventory">
              <Route index element={<Navigate to="/inventory/catalog" replace />} />
              <Route path="catalog" element={<InventoryCatalog />} />
              <Route path="movements" element={<InventoryMovements />} />
              <Route path="replenishment" element={<InventoryReplenishment />} />
              <Route path="analytics" element={<InventoryAnalytics />} />
            </Route>
            <Route path="contacts" element={<Contacts />} />
          </Route>
        </Routes>
      </InventoryProvider>
    </FinanceProvider>
  )
}
