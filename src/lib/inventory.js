// Motor de cálculo del módulo de Inventario: valorización, punto de
// reposición, EOQ, rotación y clasificación ABC. Sin dependencias de UI.

// Meses de gratificación en Perú (jul/dic): la demanda proyectada se ajusta
// al alza para no quedarse corto antes de la temporada alta.
const SEASONALITY_MONTHS = [7, 12]
const SEASONALITY_FACTOR = 1.4

const monthOf = (dateStr) => new Date(dateStr).getMonth() + 1
const daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / (1000 * 60 * 60 * 24))

// Valor total del inventario en soles: Σ (Stock Actual × CUP). Alimenta el
// casillero de "Total Activos" en el Estado Financiero.
export function valorInventario(products) {
  return products.reduce((s, p) => s + p.stockActual * p.cup, 0)
}

// Unidades vendidas (salidas reales, no ajustes) de un producto en la ventana
// de días indicada, contadas desde refDate hacia atrás.
export function unidadesVendidas(movements, productId, windowDays = 30, refDate = new Date()) {
  return movements
    .filter((m) => m.productId === productId && m.tipo === 'salida' && daysBetween(m.fecha, refDate) <= windowDays && daysBetween(m.fecha, refDate) >= 0)
    .reduce((s, m) => s + m.cantidad, 0)
}

// Ventas Diarias Promedio ($V_{prom}$): unidades vendidas en el último mes / 30.
export function ventasDiariasPromedio(movements, productId, refDate = new Date()) {
  return unidadesVendidas(movements, productId, 30, refDate) / 30
}

// Punto de Reposición (ROP) = (Ventas Diarias Promedio × Tiempo de Entrega) + Stock de Seguridad.
export function getReorderPoint(product, movements, refDate = new Date()) {
  const vProm = ventasDiariasPromedio(movements, product.id, refDate)
  return vProm * product.leadTimeDias + product.stockSeguridad
}

// Estado del stock frente al punto de reposición dinámico.
export function getStockStatus(product, rop) {
  if (product.stockActual <= product.stockMinimo) return 'critico'
  if (product.stockActual <= rop) return 'alerta'
  return 'ok'
}

// EOQ simplificada = √(2 × D × S / H). D: demanda mensual proyectada
// (unidades vendidas el último mes, con factor de estacionalidad en
// jul/dic por gratificaciones). S: costo de pedido. H: costo de mantener
// una unidad en almacén durante el periodo. D y H se asumen en la misma
// base temporal (mensual) para que el resultado sea dimensionalmente válido.
export function getEOQ(product, movements, refDate = new Date()) {
  const demandaBase = unidadesVendidas(movements, product.id, 30, refDate)
  const factor = SEASONALITY_MONTHS.includes(monthOf(refDate)) ? SEASONALITY_FACTOR : 1
  const D = demandaBase * factor
  if (D <= 0 || product.costoMantener <= 0) return { eoq: 0, demanda: D, factorEstacionalidad: factor }
  const eoq = Math.sqrt((2 * D * product.costoPedido) / product.costoMantener)
  return { eoq: Math.round(eoq), demanda: D, factorEstacionalidad: factor }
}

// Rotación de Inventario = Costo de Ventas del periodo / Inventario Promedio.
// Aproxima el "inventario promedio" con el valor actual cuando no hay serie
// histórica de valorización (limitación conocida del MVP).
export function getRotacionInventario(costoVentasPeriodo, valorInventarioPromedio) {
  return valorInventarioPromedio > 0 ? costoVentasPeriodo / valorInventarioPromedio : 0
}

// Días de Permanencia en Almacén (DPA) = 365 / Rotación.
export function getDiasPermanencia(rotacion) {
  return rotacion > 0 ? 365 / rotacion : null
}

// Clasificación ABC (Pareto): ordena productos por ingresos generados
// (unidades vendidas × precio de venta) y los agrupa por su contribución
// acumulada. A = 80% de ingresos, B = hasta 95%, C = el resto (inmovilizado).
export function getClasificacionABC(products, movements, refDate = new Date(), windowDays = 90) {
  const withRevenue = products.map((p) => {
    const unidades = unidadesVendidas(movements, p.id, windowDays, refDate)
    return { product: p, unidades, ingresos: unidades * p.precioVenta }
  }).sort((a, b) => b.ingresos - a.ingresos)

  const totalIngresos = withRevenue.reduce((s, r) => s + r.ingresos, 0)
  let acumulado = 0
  return withRevenue.map((r) => {
    acumulado += r.ingresos
    const pctAcumulado = totalIngresos > 0 ? acumulado / totalIngresos : 0
    const clase = totalIngresos === 0 ? 'C' : pctAcumulado <= 0.8 ? 'A' : pctAcumulado <= 0.95 ? 'B' : 'C'
    return { ...r, pctAcumulado, clase }
  })
}
