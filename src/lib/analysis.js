import { toBase, frozenToBase } from './utils'
import { mockCategories, CURRENT_ASSET_TYPES, CURRENT_LIABILITY_TYPES } from '../data/mockData'

// Umbrales del motor de reglas (reemplaza a la IA con lógica determinística).
export const HEALTHY_CURRENT_RATIO = 1
export const HEALTHY_ADMIN_PCT = 0.30

const days = (from, to) => {
  const a = new Date(from); a.setHours(0, 0, 0, 0)
  const b = new Date(to); b.setHours(0, 0, 0, 0)
  return Math.round((b - a) / (1000 * 60 * 60 * 24))
}
const grupoOf = (categoryName) => mockCategories.find(c => c.name === categoryName)?.grupo || 'admin'
const invSubtotalSoles = (i, rate) => toBase(i.subtotal, i.currency, i.tipoCambio ?? rate)

// Liquidez: corriente vs no corriente aproximado por tipo de cuenta. En soles.
export function getLiquidity(accounts, rate) {
  let currentAssets = 0, currentLiabilities = 0
  for (const a of accounts) {
    const soles = toBase(a.balance, a.currency, rate)
    const isLiab = a.nature === 'liability' || a.balance < 0
    if (isLiab) {
      if (CURRENT_LIABILITY_TYPES.includes(a.type)) currentLiabilities += Math.abs(soles)
    } else if (CURRENT_ASSET_TYPES.includes(a.type)) {
      currentAssets += soles
    }
  }
  return {
    currentAssets,
    currentLiabilities,
    workingCapital: currentAssets - currentLiabilities,
    currentRatio: currentLiabilities > 0 ? currentAssets / currentLiabilities : null,
  }
}

// Estado de Resultados (devengado) en soles.
// Ventas = subtotales de facturas emitidas (no anuladas) + ingresos directos.
// Las cobranzas NO son ventas (ya se contaron al emitir la factura).
// movements: movimientos de inventario (ver src/context/InventoryContext.jsx).
// El Costo de Ventas de mercadería sale del consumo real de stock (salidas ×
// CUP vigente), no de la factura de compra — la compra capitaliza inventario
// (activo) y su costo se reconoce recién cuando esa unidad se vende.
export function getIncomeStatement(invoices, transactions, movements = [], rate) {
  const salesInvoices = invoices.filter(i => i.type === 'issued' && i.estado !== 'anulada')
  const ventasFacturadas = salesInvoices.reduce((s, i) => s + invSubtotalSoles(i, rate), 0)
  const ingresosDirectos = transactions
    .filter(t => t.type === 'income' && t.concept === 'direct_income')
    .reduce((s, t) => s + frozenToBase(t, rate), 0)
  const ventas = ventasFacturadas + ingresosDirectos

  // Facturas de compra que ya se registraron como entrada de inventario: su
  // costo se reconoce vía consumo de stock más abajo, no aquí (evita doble conteo).
  const invoiceIdsCapitalizados = new Set(movements.map(m => m.refInvoiceId).filter(Boolean))

  let costoVentas = 0, gastosAdmin = 0
  // Consumo de inventario (salidas reales por venta) al CUP vigente.
  const costoVentasInventario = movements
    .filter(m => m.tipo === 'salida')
    .reduce((s, m) => s + m.cantidad * m.cupUnitario, 0)
  costoVentas += costoVentasInventario

  // Compras (facturas recibidas) como costo/gasto devengado, por grupo de la
  // factura — solo las que NO se capitalizaron como inventario.
  for (const i of invoices.filter(i => i.type === 'received' && i.estado !== 'anulada')) {
    if (invoiceIdsCapitalizados.has(i.id)) continue
    const val = invSubtotalSoles(i, rate)
    if (i.grupo === 'costo_ventas') costoVentas += val
    else gastosAdmin += val
  }
  // Gastos directos sin factura, por grupo de su categoría.
  for (const t of transactions.filter(t => t.type === 'expense' && t.concept === 'operating_expense')) {
    const val = frozenToBase(t, rate)
    if (grupoOf(t.category) === 'costo_ventas') costoVentas += val
    else gastosAdmin += val
  }
  // Planillas e impuestos: gasto administrativo del periodo.
  for (const t of transactions.filter(t => t.type === 'expense' && t.concept === 'obligation_payment')) {
    gastosAdmin += frozenToBase(t, rate)
  }

  const utilidadOperativa = ventas - costoVentas - gastosAdmin
  const utilidadNeta = utilidadOperativa // sin gastos financieros aún
  return {
    ventas, ventasFacturadas, ingresosDirectos,
    costoVentas, gastosAdmin, utilidadOperativa, utilidadNeta,
    costoPct: ventas > 0 ? costoVentas / ventas : 0,
    adminPct: ventas > 0 ? gastosAdmin / ventas : 0,
    utilidadPct: ventas > 0 ? utilidadOperativa / ventas : 0,
    margenNeto: ventas > 0 ? utilidadNeta / ventas : null,
  }
}

// Periodo Promedio de Cobro / Pago: días entre emisión y pago (ciclo completo).
function avgPeriod(invoices, payments, tipo) {
  const ids = new Set(invoices.filter(i => i.type === tipo).map(i => i.id))
  const spans = payments
    .filter(p => ids.has(p.facturaId))
    .map(p => days(invoices.find(i => i.id === p.facturaId).date, p.fechaPago))
  if (spans.length === 0) return null
  return spans.reduce((s, d) => s + d, 0) / spans.length
}
export const getPPC = (invoices, payments) => avgPeriod(invoices, payments, 'issued')
export const getPPP = (invoices, payments) => avgPeriod(invoices, payments, 'received')

// Rentabilidad sobre Activos: utilidad neta / total de activos (en soles).
export function getROA(utilidadNeta, totalAssets) {
  return totalAssets > 0 ? utilidadNeta / totalAssets : null
}

// Motor de reglas: genera los insights del "Asesor" en lenguaje sencillo.
// tone: 'good' (verde) | 'warn' (naranja) | 'bad' (rojo). Ordenados por severidad.
export function buildInsights({ liquidity, income, ppc, ppp }, fmt) {
  const out = []
  const { currentRatio, workingCapital } = liquidity

  if (currentRatio == null) {
    out.push({ tone: 'good', title: 'Sin deuda de corto plazo', text: 'No tienes pasivos corrientes registrados; tu liquidez inmediata es holgada.' })
  } else if (currentRatio < HEALTHY_CURRENT_RATIO) {
    out.push({ tone: 'bad', title: 'Alerta de liquidez', text: `Tu razón corriente es ${currentRatio.toFixed(2)}x: solo tienes ${fmt(currentRatio)} por cada sol de deuda de corto plazo. Estás corto para cubrir tus obligaciones.` })
  } else if (currentRatio < 1.5) {
    out.push({ tone: 'warn', title: 'Liquidez ajustada', text: `Razón corriente ${currentRatio.toFixed(2)}x: tienes ${fmt(currentRatio)} por cada sol de deuda. Cuida tu caja este mes.` })
  } else {
    out.push({ tone: 'good', title: 'Respaldo de corto plazo sólido', text: `Razón corriente ${currentRatio.toFixed(2)}x: tienes ${fmt(currentRatio)} para cubrir cada sol de deuda corporativa.` })
  }

  if (workingCapital < 0) {
    out.push({ tone: 'bad', title: 'Sin oxígeno para operar', text: 'Tu capital de trabajo es negativo: tus deudas de corto plazo superan tus activos corrientes.' })
  }

  if (income.adminPct > HEALTHY_ADMIN_PCT) {
    out.push({ tone: 'warn', title: 'Gastos administrativos altos', text: `Tus gastos administrativos se comen el ${(income.adminPct * 100).toFixed(0)}% de las ventas (lo sano es ≤ ${HEALTHY_ADMIN_PCT * 100}%). Busca fugas de dinero.` })
  }

  if (ppc != null && ppp != null && ppc > ppp) {
    out.push({ tone: 'bad', title: 'Descalce comercial', text: `Cobras en ${Math.round(ppc)} días pero pagas a tus proveedores en ${Math.round(ppp)}. Estás financiando a tus clientes con tu propio bolsillo.` })
  }

  if (income.margenNeto != null) {
    if (income.margenNeto > 0) {
      out.push({ tone: 'good', title: 'Rentabilidad positiva', text: `De cada sol vendido, ${fmt(income.margenNeto)} queda como ganancia limpia (margen neto ${(income.margenNeto * 100).toFixed(0)}%).` })
    } else {
      out.push({ tone: 'bad', title: 'Operación en pérdida', text: 'Tus costos y gastos superan tus ventas del periodo: el margen neto es negativo.' })
    }
  }

  const order = { bad: 0, warn: 1, good: 2 }
  return out.sort((a, b) => order[a.tone] - order[b.tone])
}
