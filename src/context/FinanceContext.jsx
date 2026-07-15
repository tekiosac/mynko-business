import { useState } from 'react'
import { mockAccounts, mockTransactions, mockInvoices, mockPayments } from '../data/mockData'
import { DEFAULT_EXCHANGE_RATE } from '../lib/utils'
import { FinanceContext } from './financeStore'

// Estado compartido entre módulos: registrar una transacción aplica sus
// efectos en Facturas (abona la factura vinculada) y en el Estado Financiero
// (actualiza el saldo de la cuenta según su naturaleza contable).
export function FinanceProvider({ children }) {
  const [accounts, setAccounts] = useState(mockAccounts)
  const [transactions, setTransactions] = useState(mockTransactions)
  const [invoices, setInvoices] = useState(mockInvoices)
  const [payments, setPayments] = useState(mockPayments)
  // Tipo de cambio USD → PEN (soles), configurable desde la UI.
  const [exchangeRate, setExchangeRate] = useState(DEFAULT_EXCHANGE_RATE)

  const addAccount = (account) => setAccounts((prev) => [...prev, account])
  const deleteAccount = (id) => setAccounts((prev) => prev.filter((a) => a.id !== id))

  // Al emitir/registrar una factura el saldo pendiente arranca igual al total.
  const addInvoice = (invoice) => setInvoices((prev) => [{ ...invoice, saldoPendiente: invoice.total, estado: 'pendiente' }, ...prev])
  const anularInvoice = (id) => setInvoices((prev) => prev.map((i) => (i.id === id ? { ...i, estado: 'anulada' } : i)))

  // Aplica un abono a la caja y, si corresponde, a la factura vinculada.
  const addTransaction = (tx) => {
    setTransactions((prev) => [tx, ...prev])

    if (tx.invoiceId) {
      // Abono a la factura: saldo_pendiente = saldo_pendiente − monto_pagado
      setInvoices((prev) => prev.map((inv) => {
        if (inv.id !== tx.invoiceId) return inv
        const saldo = Math.max(0, +(inv.saldoPendiente - tx.amount).toFixed(2))
        return { ...inv, saldoPendiente: saldo, estado: saldo <= 0 ? 'pagada' : 'parcial' }
      }))
      // Registro en la tabla intermedia pagos_facturas
      setPayments((prev) => [
        { id: `p${Date.now()}`, facturaId: tx.invoiceId, movimientoCajaId: tx.id, montoPagado: tx.amount, fechaPago: tx.date },
        ...prev,
      ])
    }

    // La cuenta se mueve según su naturaleza: en un activo la entrada suma;
    // en un pasivo (ej. tarjeta) la entrada abona la deuda y la salida la incrementa.
    setAccounts((prev) => prev.map((a) => {
      if (a.name !== tx.account) return a
      const inflow = tx.type === 'income'
      const delta = a.nature === 'liability'
        ? (inflow ? -tx.amount : tx.amount)
        : (inflow ? tx.amount : -tx.amount)
      return { ...a, balance: a.balance + delta }
    }))
  }

  // "Vincular Pago" desde Facturas: crea el movimiento de caja y lo abona a la
  // factura. El pago se registra en la moneda de la factura, con el tipo de
  // cambio del día del pago (que puede diferir del de la emisión).
  const payInvoice = ({ invoice, monto, fecha, account, tipoCambio }) => {
    addTransaction({
      id: Date.now().toString(),
      date: fecha,
      type: invoice.type === 'issued' ? 'income' : 'expense',
      concept: invoice.type === 'issued' ? 'invoice_collection' : 'supplier_payment',
      invoiceId: invoice.id,
      amount: monto,
      currency: invoice.currency,
      tipoCambio: invoice.currency === 'USD' ? tipoCambio : 1,
      category: invoice.type === 'issued' ? 'Cobranza' : 'Pago a proveedor',
      account,
      description: `${invoice.type === 'issued' ? 'Cobro' : 'Pago'} factura ${invoice.serie} - ${invoice.contact}`,
    })
  }

  return (
    <FinanceContext.Provider value={{
      accounts, transactions, invoices, payments, exchangeRate,
      setExchangeRate, addAccount, deleteAccount, addInvoice, anularInvoice,
      addTransaction, payInvoice,
    }}>
      {children}
    </FinanceContext.Provider>
  )
}
