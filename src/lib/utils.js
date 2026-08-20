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
// inventoryValue: valor del inventario (Stock × CUP, en soles) — se suma como
// activo corriente adicional (ver src/lib/inventory.js → valorInventario).
// El patrimonio se deriva de la ecuación contable: Activo = Pasivo + Patrimonio
export function getFinancialTotals(accounts, rate = DEFAULT_EXCHANGE_RATE, inventoryValue = 0) {
  let totalAssets = 0
  let totalLiabilities = 0
  for (const a of accounts) {
    const soles = toBase(a.balance, a.currency, rate)
    if (a.nature === 'liability' || a.balance < 0) totalLiabilities += Math.abs(soles)
    else totalAssets += soles
  }
  totalAssets += inventoryValue
  return { totalAssets, totalLiabilities, equity: totalAssets - totalLiabilities }
}

export function isLiabilityAccount(account) {
  return account.nature === 'liability' || account.balance < 0
}

// Variación porcentual entre el periodo calendario (mes o trimestre) más
// reciente con datos y el inmediatamente anterior. entries: [{ date, value }].
// periodMonths: 1 = mensual, 3 = trimestral. pct es null cuando no hay
// periodo anterior con datos para comparar (no se puede calcular %) — el
// baseline puede ser negativo (ej. utilidad), por eso se divide entre su
// valor absoluto para que el signo del % siga siendo el de la variación real.
function getPeriodOverPeriodChange(entries, periodMonths) {
  if (entries.length === 0) return { current: 0, previous: 0, pct: null }
  const periodIndex = (dateStr) => {
    const d = new Date(dateStr)
    return Math.floor((d.getFullYear() * 12 + d.getMonth()) / periodMonths)
  }
  const byPeriod = new Map()
  for (const { date, value } of entries) {
    const key = periodIndex(date)
    byPeriod.set(key, (byPeriod.get(key) || 0) + value)
  }
  const latestKey = Math.max(...byPeriod.keys())
  const current = byPeriod.get(latestKey) || 0
  const previous = byPeriod.get(latestKey - 1) || 0
  const pct = previous !== 0 ? ((current - previous) / Math.abs(previous)) * 100 : null
  return { current, previous, pct }
}

// Se usa para indicadores de tendencia ("↑12% desde el último mes").
export function getMonthOverMonthChange(entries) {
  return getPeriodOverPeriodChange(entries, 1)
}

// Se usa para métricas más volátiles mes a mes (ej. flujo de caja, que
// incluye cobros/pagos puntuales grandes) — el trimestre suaviza el ruido
// en ambos lados de la comparación.
export function getQuarterOverQuarterChange(entries) {
  return getPeriodOverPeriodChange(entries, 3)
}

export function daysUntil(dateStr) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(dateStr)
  target.setHours(0, 0, 0, 0)
  return Math.ceil((target - today) / (1000 * 60 * 60 * 24))
}
