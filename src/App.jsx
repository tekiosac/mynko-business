import { Routes, Route, Navigate } from 'react-router-dom'
import { FinanceProvider } from './context/FinanceContext'
import Layout from './components/Layout'
import Analysis from './pages/Analysis'
import Transactions from './pages/Transactions'
import FinancialStatement from './pages/FinancialStatement'
import Invoices from './pages/Invoices'
import Contacts from './pages/Contacts'

export default function App() {
  return (
    <FinanceProvider>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/analysis" replace />} />
          <Route path="analysis" element={<Analysis />} />
          <Route path="dashboard" element={<Navigate to="/analysis" replace />} />
          <Route path="transactions" element={<Transactions />} />
          <Route path="financial-statement" element={<FinancialStatement />} />
          <Route path="accounts" element={<Navigate to="/financial-statement" replace />} />
          <Route path="invoices" element={<Invoices />} />
          <Route path="contacts" element={<Contacts />} />
        </Route>
      </Routes>
    </FinanceProvider>
  )
}
