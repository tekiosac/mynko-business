// Matriz de conceptos financieros: no todo movimiento de dinero es un ingreso
// o gasto que afecte la utilidad (principio del devengo). Cada transacción
// declara su concepto y con eso se decide su impacto en los demás módulos.
//
// flow:         'in' = entrada de dinero, 'out' = salida
// affectsPnL:   true si va al Estado de Resultados (afecta la utilidad neta)
// linksInvoice: tipo de factura que puede liquidar ('issued' | 'received' | null)
export const TRANSACTION_CONCEPTS = {
  invoice_collection: {
    label: 'Cobranza de factura',
    flow: 'in',
    affectsPnL: false,
    linksInvoice: 'issued',
    impact: 'Cambio de activo: reduce Cuentas por Cobrar y alimenta la caja. El ingreso ya se registró al emitir la factura.',
  },
  direct_income: {
    label: 'Venta / Ingreso directo',
    flow: 'in',
    affectsPnL: true,
    linksInvoice: null,
    impact: 'Ingreso del periodo: afecta la utilidad neta.',
  },
  loan_received: {
    label: 'Préstamo recibido',
    flow: 'in',
    affectsPnL: false,
    linksInvoice: null,
    impact: 'Incrementa un pasivo financiero. No va al Estado de Resultados.',
  },
  capital_contribution: {
    label: 'Aporte de socios',
    flow: 'in',
    affectsPnL: false,
    linksInvoice: null,
    impact: 'Incrementa el patrimonio. No va al Estado de Resultados.',
  },
  supplier_payment: {
    label: 'Pago a proveedor',
    flow: 'out',
    affectsPnL: false,
    linksInvoice: 'received',
    impact: 'Reduce Cuentas por Pagar y descuenta la caja. El gasto se devengó con la factura.',
  },
  operating_expense: {
    label: 'Gasto corriente',
    flow: 'out',
    affectsPnL: true,
    linksInvoice: null,
    impact: 'Gasto del periodo: afecta la utilidad neta.',
  },
  debt_payment: {
    label: 'Pago de deuda',
    flow: 'out',
    affectsPnL: false,
    linksInvoice: null,
    impact: 'Amortización: reduce un pasivo financiero. Solo los intereses serían gasto.',
  },
  obligation_payment: {
    label: 'Impuestos / Planillas',
    flow: 'out',
    affectsPnL: false,
    linksInvoice: null,
    impact: 'Reduce pasivos laborales y tributarios ya devengados.',
  },
}

export function conceptsForFlow(flow) {
  return Object.entries(TRANSACTION_CONCEPTS).filter(([, c]) => c.flow === flow)
}

export function txAffectsPnL(tx) {
  // Transacciones sin concepto (datos previos) se tratan como operativas
  return TRANSACTION_CONCEPTS[tx.concept]?.affectsPnL ?? true
}

export function conceptLabel(tx) {
  return TRANSACTION_CONCEPTS[tx.concept]?.label ?? (tx.type === 'income' ? 'Ingreso' : 'Gasto')
}
