// nature: 'asset' = saldo deudor (activo) | 'liability' = saldo acreedor (pasivo)
// Los pasivos se almacenan en valor absoluto: el saldo representa el monto adeudado.
// currency: 'PEN' (soles, base) o 'USD' (se convierte con el tipo de cambio).
export const mockAccounts = [
  { id: '1', name: 'Cuenta Corriente BCP', type: 'bank', nature: 'asset', balance: 124500, currency: 'PEN' },
  { id: '2', name: 'Caja Chica', type: 'cash', nature: 'asset', balance: 8200, currency: 'PEN' },
  { id: '3', name: 'Cuenta Dólares Interbank', type: 'bank', nature: 'asset', balance: 12000, currency: 'USD' },
  { id: '4', name: 'Tarjeta Corporativa BBVA', type: 'credit', nature: 'liability', balance: 15800, currency: 'PEN' },
]

// grupo (solo gastos): 'costo_ventas' (materia prima/producción) o 'admin'
// (alquiler, planillas, etc). Alimenta el Análisis Vertical del Estado de Resultados.
export const mockCategories = [
  { id: '1', name: 'Ventas', type: 'income' },
  { id: '2', name: 'Servicios', type: 'income' },
  { id: '3', name: 'Alquiler', type: 'expense', grupo: 'admin' },
  { id: '4', name: 'Planilla', type: 'expense', grupo: 'admin' },
  { id: '5', name: 'Marketing', type: 'expense', grupo: 'admin' },
  { id: '6', name: 'Software', type: 'expense', grupo: 'admin' },
  { id: '7', name: 'Otros gastos', type: 'expense', grupo: 'admin' },
  { id: '8', name: 'Materia prima', type: 'expense', grupo: 'costo_ventas' },
  { id: '9', name: 'Producción', type: 'expense', grupo: 'costo_ventas' },
]

// Naturaleza corriente/no corriente por tipo de cuenta (aproximación MVP):
// banco y caja = activo corriente; tarjeta y préstamo = pasivo corriente.
export const CURRENT_ASSET_TYPES = ['bank', 'cash']
export const CURRENT_LIABILITY_TYPES = ['credit', 'loan']

// concept: concepto financiero (ver src/lib/concepts.js) — define si el movimiento
// afecta la utilidad o solo mueve activos/pasivos/patrimonio.
// invoiceId: factura que este movimiento liquida (cobranza o pago a proveedor).
// currency: moneda del movimiento; tipoCambio: T.C. congelado del día de la
// operación (S/ x US$). En soles siempre es 1. Los totales usan este T.C. propio,
// no el de cierre, para no revaluar el histórico.
export const mockTransactions = [
  { id: '10', date: '2026-05-20', amount: 14200, type: 'income',  concept: 'direct_income',      invoiceId: null, category: 'Servicios', account: 'Cuenta Corriente BCP', currency: 'PEN', tipoCambio: 1, description: 'Consultoría mensual — mayo' },
  { id: '11', date: '2026-05-15', amount: 8100,  type: 'expense', concept: 'operating_expense',  invoiceId: null, category: 'Otros gastos', account: 'Caja Chica', currency: 'PEN', tipoCambio: 1, description: 'Gastos operativos — mayo' },
  { id: '1', date: '2026-06-05', amount: 3500,  type: 'expense', concept: 'operating_expense',  invoiceId: null, category: 'Otros gastos', account: 'Caja Chica', currency: 'PEN', tipoCambio: 1, description: 'Material de oficina' },
  { id: '2', date: '2026-06-08', amount: 1200,  type: 'expense', concept: 'operating_expense',  invoiceId: null, category: 'Software', account: 'Tarjeta Corporativa BBVA', currency: 'PEN', tipoCambio: 1, description: 'Suscripción herramientas SaaS' },
  { id: '3', date: '2026-06-10', amount: 21240, type: 'expense', concept: 'supplier_payment',   invoiceId: '5', category: 'Alquiler', account: 'Cuenta Corriente BCP', currency: 'PEN', tipoCambio: 1, description: 'Pago factura F500-002891 - Arrendadora Metro' },
  { id: '4', date: '2026-06-12', amount: 2400,  type: 'expense', concept: 'operating_expense',  invoiceId: null, category: 'Marketing', account: 'Tarjeta Corporativa BBVA', currency: 'PEN', tipoCambio: 1, description: 'Pauta digital junio' },
  { id: '5', date: '2026-06-13', amount: 8500,  type: 'income',  concept: 'direct_income',      invoiceId: null, category: 'Servicios', account: 'Cuenta Corriente BCP', currency: 'PEN', tipoCambio: 1, description: 'Consultoría Tech Solutions' },
  { id: '6', date: '2026-06-14', amount: 12000, type: 'expense', concept: 'obligation_payment', invoiceId: null, category: 'Planilla', account: 'Cuenta Corriente BCP', currency: 'PEN', tipoCambio: 1, description: 'Planilla quincena' },
  { id: '7', date: '2026-07-05', amount: 25960, type: 'income',  concept: 'invoice_collection', invoiceId: '3', category: 'Cobranza', account: 'Cuenta Corriente BCP', currency: 'PEN', tipoCambio: 1, description: 'Cobro factura F001-000043 - Grupo Norte' },
  { id: '8', date: '2026-07-08', amount: 10000, type: 'income',  concept: 'invoice_collection', invoiceId: '2', category: 'Cobranza', account: 'Cuenta Corriente BCP', currency: 'PEN', tipoCambio: 1, description: 'Cobro parcial factura F001-000044 - Tech Solutions' },
  { id: '9', date: '2026-06-18', amount: 2000,  type: 'income',  concept: 'direct_income',      invoiceId: null, category: 'Servicios', account: 'Cuenta Dólares Interbank', currency: 'USD', tipoCambio: 3.70, description: 'Consultoría export (T.C. 3.70)' },
]

export const mockContacts = [
  { id: '1', name: 'Acme Corp S.A.C.', type: 'customer', email: 'pagos@acme.pe', phone: '+51 1 234 5678', ruc: '20512345678' },
  { id: '2', name: 'Tech Solutions S.A.C.', type: 'customer', email: 'finanzas@techsol.pe', phone: '+51 1 876 5432', ruc: '20487654321' },
  { id: '3', name: 'Grupo Norte E.I.R.L.', type: 'customer', email: 'cuentas@gruponorte.pe', phone: '+51 44 987 654', ruc: '20698765432' },
  { id: '4', name: 'Arrendadora Metro S.A.', type: 'supplier', email: 'cobranza@metro.pe', phone: '+51 1 222 3333', ruc: '20336667778' },
  { id: '5', name: 'Publicidad Digital Perú S.A.C.', type: 'supplier', email: 'facturacion@pubdigital.pe', phone: '+51 1 444 5555', ruc: '20445556667' },
  { id: '6', name: 'Insumos del Norte S.A.C.', type: 'supplier', email: 'ventas@insumosnorte.pe', phone: '+51 44 555 666', ruc: '20556677889' },
]

// Facturas (documentos). subtotal + igv (18%) = total.
// saldoPendiente: empieza igual al total y disminuye con cada pago registrado.
// estado: 'pendiente' | 'parcial' | 'pagada' | 'anulada' (el vencimiento se deriva de la fecha).
// tipoCambio: T.C. congelado del día de emisión (S/ x US$); en soles es 1.
// grupo (solo facturas recibidas/compras): 'costo_ventas' o 'admin' para el Análisis Vertical.
export const mockInvoices = [
  { id: '1', serie: 'F001-000045', contact: 'Acme Corp S.A.C.',              ruc: '20512345678', type: 'issued',   currency: 'PEN', tipoCambio: 1,    subtotal: 45000, igv: 8100, total: 53100, saldoPendiente: 53100, date: '2026-06-01', dueDate: '2026-06-30', estado: 'pendiente' },
  { id: '2', serie: 'F001-000044', contact: 'Tech Solutions S.A.C.',         ruc: '20487654321', type: 'issued',   currency: 'PEN', tipoCambio: 1,    subtotal: 18500, igv: 3330, total: 21830, saldoPendiente: 11830, date: '2026-05-20', dueDate: '2026-06-20', estado: 'parcial' },
  { id: '3', serie: 'F001-000043', contact: 'Grupo Norte E.I.R.L.',          ruc: '20698765432', type: 'issued',   currency: 'PEN', tipoCambio: 1,    subtotal: 22000, igv: 3960, total: 25960, saldoPendiente: 0,     date: '2026-05-15', dueDate: '2026-06-14', estado: 'pagada' },
  { id: '4', serie: 'F001-000042', contact: 'Acme Corp S.A.C.',              ruc: '20512345678', type: 'issued',   currency: 'USD', tipoCambio: 3.72, subtotal: 5000,  igv: 900,  total: 5900,  saldoPendiente: 5900,  date: '2026-06-20', dueDate: '2026-07-15', estado: 'pendiente' },
  { id: '5', serie: 'F500-002891', contact: 'Arrendadora Metro S.A.',        ruc: '20336667778', type: 'received', currency: 'PEN', tipoCambio: 1,    subtotal: 18000, igv: 3240, total: 21240, saldoPendiente: 0,     date: '2026-06-01', dueDate: '2026-06-10', estado: 'pagada',    grupo: 'admin' },
  { id: '6', serie: 'F120-001034', contact: 'Publicidad Digital Perú S.A.C.', ruc: '20445556667', type: 'received', currency: 'PEN', tipoCambio: 1,    subtotal: 2400,  igv: 432,  total: 2832,  saldoPendiente: 2832,  date: '2026-06-10', dueDate: '2026-07-10', estado: 'pendiente', grupo: 'admin' },
  { id: '7', serie: 'F200-004521', contact: 'Insumos del Norte S.A.C.',      ruc: '20556677889', type: 'received', currency: 'PEN', tipoCambio: 1,    subtotal: 15000, igv: 2700, total: 17700, saldoPendiente: 17700, date: '2026-06-15', dueDate: '2026-07-20', estado: 'pendiente', grupo: 'costo_ventas' },
]

// pagos_facturas: tabla intermedia. Vincula una factura con el movimiento de caja
// que la abona (movimientoCajaId apunta a una transacción). Permite pagos parciales.
export const mockPayments = [
  { id: 'p1', facturaId: '3', movimientoCajaId: '7', montoPagado: 25960, fechaPago: '2026-07-05' },
  { id: 'p2', facturaId: '2', movimientoCajaId: '8', montoPagado: 10000, fechaPago: '2026-07-08' },
  { id: 'p3', facturaId: '5', movimientoCajaId: '3', montoPagado: 21240, fechaPago: '2026-06-10' },
]

// Productos de inventario. cup: Costo Unitario Promedio (NIIF PYMES Sección 13,
// promedio ponderado). leadTimeDias/stockSeguridad/costoPedido/costoMantener
// alimentan las fórmulas de Punto de Reposición (ROP) y Cantidad Económica de
// Pedido (EOQ) en la sección de Reabastecimiento.
export const mockProducts = [
  { id: 'p1', sku: 'MOU-001', name: 'Mouse Inalámbrico Logitech', stockActual: 42, stockMinimo: 15, cup: 18.50, precioVenta: 39.90, leadTimeDias: 7,  stockSeguridad: 10, costoPedido: 25, costoMantener: 4.20 },
  { id: 'p2', sku: 'TEC-014', name: 'Teclado Mecánico RGB',        stockActual: 18, stockMinimo: 10, cup: 45.00, precioVenta: 89.90, leadTimeDias: 10, stockSeguridad: 6,  costoPedido: 30, costoMantener: 9.00 },
  { id: 'p3', sku: 'MON-007', name: 'Monitor 24" Full HD',         stockActual: 6,  stockMinimo: 5,  cup: 420.00, precioVenta: 699.00, leadTimeDias: 15, stockSeguridad: 3,  costoPedido: 60, costoMantener: 65.00 },
  { id: 'p4', sku: 'CAB-022', name: 'Cable HDMI 2m',                stockActual: 85, stockMinimo: 30, cup: 6.50,  precioVenta: 14.90, leadTimeDias: 5,  stockSeguridad: 20, costoPedido: 15, costoMantener: 1.20 },
  { id: 'p5', sku: 'SOP-003', name: 'Soporte Laptop Aluminio',      stockActual: 9,  stockMinimo: 8,  cup: 35.00, precioVenta: 69.90, leadTimeDias: 12, stockSeguridad: 5,  costoPedido: 20, costoMantener: 6.00 },
  { id: 'p6', sku: 'AUD-011', name: 'Audífonos USB Diadema',        stockActual: 40, stockMinimo: 12, cup: 28.00, precioVenta: 55.00, leadTimeDias: 9,  stockSeguridad: 8,  costoPedido: 22, costoMantener: 5.00 },
]

// Movimientos de inventario. tipo: 'entrada' (compra) | 'salida' (venta) |
// 'ajuste_entrada' (balance inicial) | 'ajuste_salida' (merma/robo/autoconsumo).
// cupUnitario: costo unitario vigente al momento del movimiento (snapshot).
// refInvoiceId: factura que originó el movimiento (null si es manual).
export const mockInventoryMovements = [
  { id: 'm1',  productId: 'p1', tipo: 'entrada', cantidad: 60, cupUnitario: 17.80,  fecha: '2026-06-02', motivo: 'Compra inicial', refInvoiceId: null },
  { id: 'm2',  productId: 'p2', tipo: 'entrada', cantidad: 25, cupUnitario: 43.50,  fecha: '2026-06-04', motivo: 'Compra inicial', refInvoiceId: null },
  { id: 'm3',  productId: 'p3', tipo: 'entrada', cantidad: 10, cupUnitario: 405.00, fecha: '2026-06-05', motivo: 'Compra inicial', refInvoiceId: null },
  { id: 'm4',  productId: 'p4', tipo: 'entrada', cantidad: 120, cupUnitario: 6.20,  fecha: '2026-06-03', motivo: 'Compra inicial', refInvoiceId: null },
  { id: 'm5',  productId: 'p5', tipo: 'entrada', cantidad: 20, cupUnitario: 33.50,  fecha: '2026-06-06', motivo: 'Compra inicial', refInvoiceId: null },
  { id: 'm6',  productId: 'p6', tipo: 'entrada', cantidad: 45, cupUnitario: 27.00,  fecha: '2026-06-07', motivo: 'Compra inicial', refInvoiceId: null },

  { id: 'm7',  productId: 'p1', tipo: 'salida', cantidad: 5, cupUnitario: 18.50, fecha: '2026-07-22', motivo: 'Venta mostrador', refInvoiceId: null },
  { id: 'm8',  productId: 'p1', tipo: 'salida', cantidad: 6, cupUnitario: 18.50, fecha: '2026-07-29', motivo: 'Venta mostrador', refInvoiceId: null },
  { id: 'm9',  productId: 'p1', tipo: 'salida', cantidad: 4, cupUnitario: 18.50, fecha: '2026-08-05', motivo: 'Venta mostrador', refInvoiceId: null },
  { id: 'm10', productId: 'p1', tipo: 'salida', cantidad: 8, cupUnitario: 18.50, fecha: '2026-08-10', motivo: 'Venta mostrador', refInvoiceId: null },
  { id: 'm11', productId: 'p1', tipo: 'salida', cantidad: 7, cupUnitario: 18.50, fecha: '2026-08-16', motivo: 'Venta mostrador', refInvoiceId: null },

  { id: 'm12', productId: 'p2', tipo: 'salida', cantidad: 4, cupUnitario: 45.00, fecha: '2026-07-25', motivo: 'Venta mostrador', refInvoiceId: null },
  { id: 'm13', productId: 'p2', tipo: 'salida', cantidad: 5, cupUnitario: 45.00, fecha: '2026-08-08', motivo: 'Venta mostrador', refInvoiceId: null },
  { id: 'm14', productId: 'p2', tipo: 'salida', cantidad: 3, cupUnitario: 45.00, fecha: '2026-08-14', motivo: 'Venta mostrador', refInvoiceId: null },

  { id: 'm15', productId: 'p3', tipo: 'salida', cantidad: 3, cupUnitario: 420.00, fecha: '2026-07-28', motivo: 'Venta mostrador', refInvoiceId: null },
  { id: 'm16', productId: 'p3', tipo: 'salida', cantidad: 4, cupUnitario: 420.00, fecha: '2026-08-12', motivo: 'Venta mostrador', refInvoiceId: null },
  { id: 'm17', productId: 'p3', tipo: 'salida', cantidad: 2, cupUnitario: 420.00, fecha: '2026-08-17', motivo: 'Venta mostrador', refInvoiceId: null },

  { id: 'm18', productId: 'p4', tipo: 'salida', cantidad: 6, cupUnitario: 6.50, fecha: '2026-07-23', motivo: 'Venta mostrador', refInvoiceId: null },
  { id: 'm19', productId: 'p4', tipo: 'salida', cantidad: 7, cupUnitario: 6.50, fecha: '2026-08-03', motivo: 'Venta mostrador', refInvoiceId: null },
  { id: 'm20', productId: 'p4', tipo: 'salida', cantidad: 5, cupUnitario: 6.50, fecha: '2026-08-15', motivo: 'Venta mostrador', refInvoiceId: null },
  { id: 'm25', productId: 'p4', tipo: 'ajuste_salida', cantidad: 3, cupUnitario: 6.50, fecha: '2026-07-15', motivo: 'Merma — cables dañados', refInvoiceId: null },

  { id: 'm21', productId: 'p5', tipo: 'salida', cantidad: 5, cupUnitario: 35.00, fecha: '2026-07-26', motivo: 'Venta mostrador', refInvoiceId: null },
  { id: 'm22', productId: 'p5', tipo: 'salida', cantidad: 6, cupUnitario: 35.00, fecha: '2026-08-09', motivo: 'Venta mostrador', refInvoiceId: null },
  { id: 'm23', productId: 'p5', tipo: 'salida', cantidad: 4, cupUnitario: 35.00, fecha: '2026-08-18', motivo: 'Venta mostrador', refInvoiceId: null },

  { id: 'm24', productId: 'p6', tipo: 'salida', cantidad: 1, cupUnitario: 28.00, fecha: '2026-08-01', motivo: 'Venta mostrador', refInvoiceId: null },
]

export const mockCashFlow = [
  { month: 'Ene', income: 68000, expense: 42000 },
  { month: 'Feb', income: 72000, expense: 38000 },
  { month: 'Mar', income: 55000, expense: 44000 },
  { month: 'Abr', income: 91000, expense: 47000 },
  { month: 'May', income: 78000, expense: 52000 },
  { month: 'Jun', income: 85000, expense: 45000 },
]
