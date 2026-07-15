import { daysUntil } from './utils'

// IGV peruano: 18% sobre el subtotal.
export const IGV_RATE = 0.18

export function computeIgv(subtotal) {
  return Math.round(subtotal * IGV_RATE * 100) / 100
}

// Estados del documento (SUNAT): el vencimiento NO es un estado almacenado,
// se deriva de la fecha. 'anulada' saca la factura de todos los cálculos.
export const estadoMap = {
  pendiente: { label: 'Pendiente', variant: 'warning' },
  parcial:   { label: 'Parcial',   variant: 'blue' },
  pagada:    { label: 'Pagada',    variant: 'success' },
  anulada:   { label: 'Anulada',   variant: 'muted' },
}

// Una factura está vencida si aún debe saldo y ya pasó su fecha de vencimiento.
export function isOverdue(inv) {
  return (inv.estado === 'pendiente' || inv.estado === 'parcial') && daysUntil(inv.dueDate) < 0
}

export function isOpen(inv) {
  return inv.estado === 'pendiente' || inv.estado === 'parcial'
}

// Días de mora reales de un pago = fecha_pago − fecha_vencimiento (positivo si tarde).
function delayDays(dueDate, payDate) {
  const due = new Date(dueDate); due.setHours(0, 0, 0, 0)
  const pay = new Date(payDate); pay.setHours(0, 0, 0, 0)
  return Math.round((pay - due) / (1000 * 60 * 60 * 24))
}

// Periodo Promedio de Cobro: promedio de días de mora reales sobre los pagos
// recibidos de facturas emitidas (ventas). Devuelve null si aún no hay cobros.
export function computePPC(invoices, payments) {
  const issuedIds = new Set(invoices.filter(i => i.type === 'issued').map(i => i.id))
  const delays = payments
    .filter(p => issuedIds.has(p.facturaId))
    .map(p => {
      const inv = invoices.find(i => i.id === p.facturaId)
      return delayDays(inv.dueDate, p.fechaPago)
    })
  if (delays.length === 0) return null
  return delays.reduce((s, d) => s + d, 0) / delays.length
}
