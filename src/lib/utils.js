import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

// Moneda base del sistema: Sol peruano (PEN). Los montos en USD se convierten
// a soles con un tipo de cambio configurable para poder sumar totales.
export const BASE_CURRENCY = 'PEN'
export const DEFAULT_EXCHANGE_RATE = 3.75 // S/ por 1 USD

export function formatCurrency(amount, currency = BASE_CURRENCY) {
  return new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount)
}

// Convierte un monto a soles (moneda base) según su moneda de origen.
export function toBase(amount, currency = BASE_CURRENCY, rate = DEFAULT_EXCHANGE_RATE) {
  return currency === 'USD' ? amount * rate : amount
}

// Convierte una operación cerrada (factura/transacción) a soles usando su tipo
// de cambio congelado. El histórico NO se revalúa con el T.C. de cierre.
export function frozenToBase(op, fallbackRate = DEFAULT_EXCHANGE_RATE) {
  return toBase(op.amount ?? op.total, op.currency, op.tipoCambio ?? fallbackRate)
}

export function formatDate(dateStr) {
  return new Intl.DateTimeFormat('es-PE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateStr))
}

export function formatDateShort(dateStr) {
  return new Intl.DateTimeFormat('es-PE', {
    day: '2-digit',
    month: 'short',
  }).format(new Date(dateStr))
}

// Totales del Estado de Situación Financiera, expresados en soles (moneda base).
// Los pasivos se acumulan en valor absoluto; una cuenta de activo con saldo
// negativo (sobregiro bancario) se reclasifica como pasivo.
// El patrimonio se deriva de la ecuación contable: Activo = Pasivo + Patrimonio
export function getFinancialTotals(accounts, rate = DEFAULT_EXCHANGE_RATE) {
  let totalAssets = 0
  let totalLiabilities = 0
  for (const a of accounts) {
    const soles = toBase(a.balance, a.currency, rate)
    if (a.nature === 'liability' || a.balance < 0) totalLiabilities += Math.abs(soles)
    else totalAssets += soles
  }
  return { totalAssets, totalLiabilities, equity: totalAssets - totalLiabilities }
}

export function isLiabilityAccount(account) {
  return account.nature === 'liability' || account.balance < 0
}

export function daysUntil(dateStr) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(dateStr)
  target.setHours(0, 0, 0, 0)
  return Math.ceil((target - today) / (1000 * 60 * 60 * 24))
}
