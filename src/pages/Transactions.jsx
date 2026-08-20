import { useState } from 'react'
import { TrendingUp, TrendingDown, Plus, Search, Info, Link2, Wallet, ArrowLeftRight } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { TrendStatCard } from '../components/ui/TrendStatCard'
import { Modal, FormField, Input, Select } from '../components/ui/Modal'
import { formatCurrency, formatDate, frozenToBase, getMonthOverMonthChange, getQuarterOverQuarterChange } from '../lib/utils'
import { TRANSACTION_CONCEPTS, conceptsForFlow, txAffectsPnL, conceptLabel } from '../lib/concepts'
import { isOpen } from '../lib/invoices'
import { mockCategories } from '../data/mockData'
import { useFinance } from '../context/financeStore'
import { TEXT_POSITIVE, TEXT_NEGATIVE, TEXT_WARNING, TEXT_INFO, TINT } from '../lib/theme'

const filterOptions = ['Todos', 'Entradas', 'Salidas']

const emptyForm = {
  date: '', flow: 'in', isCollection: 'no', concept: 'direct_income',
  invoiceId: '', amount: '', currency: 'PEN', tipoCambio: '', category: '', account: '', description: '',
}

export default function Transactions() {
  const { transactions, invoices, accounts, exchangeRate, addTransaction } = useFinance()
  const [filter, setFilter] = useState('Todos')
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState(emptyForm)

  const filtered = transactions.filter((t) => {
    const matchType = filter === 'Todos' || (filter === 'Entradas' ? t.type === 'income' : t.type === 'expense')
    const matchSearch = t.description.toLowerCase().includes(search.toLowerCase()) || conceptLabel(t).toLowerCase().includes(search.toLowerCase())
    return matchType && matchSearch
  })

  // Totales en soles (moneda base) usando el T.C. congelado de cada operación,
  // no el de cierre. Solo los movimientos que afectan la utilidad van al
  // resultado del periodo; el flujo de caja neto considera todo el dinero.
  const soles = (t) => frozenToBase(t, exchangeRate)
  const periodIncome  = transactions.filter(t => t.type === 'income' && txAffectsPnL(t)).reduce((s, t) => s + soles(t), 0)
  const periodExpense = transactions.filter(t => t.type === 'expense' && txAffectsPnL(t)).reduce((s, t) => s + soles(t), 0)
  const cashIn        = transactions.filter(t => t.type === 'income').reduce((s, t) => s + soles(t), 0)
  const cashOut       = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + soles(t), 0)
  const result        = periodIncome - periodExpense
  const netCashFlow   = cashIn - cashOut

  // Variación vs. el mes calendario anterior (mes más reciente con datos vs.
  // el inmediatamente previo), para los badges de tendencia.
  const incomeTrend = getMonthOverMonthChange(
    transactions.filter(t => t.type === 'income' && txAffectsPnL(t)).map(t => ({ date: t.date, value: soles(t) }))
  )
  const expenseTrend = getMonthOverMonthChange(
    transactions.filter(t => t.type === 'expense' && txAffectsPnL(t)).map(t => ({ date: t.date, value: soles(t) }))
  )
  const resultTrend = getMonthOverMonthChange(
    transactions.filter(t => txAffectsPnL(t)).map(t => ({ date: t.date, value: t.type === 'income' ? soles(t) : -soles(t) }))
  )
  // El flujo de caja incluye cobros/pagos puntuales grandes (no solo lo
  // recurrente), así que es más ruidoso mes a mes: se compara por trimestre.
  const cashFlowTrend = getQuarterOverQuarterChange(
    transactions.map(t => ({ date: t.date, value: t.type === 'income' ? soles(t) : -soles(t) }))
  )
  const currentQuarter = Math.floor(new Date().getMonth() / 3) + 1

  // Facturas abiertas que este movimiento puede abonar según el concepto elegido
  const openIssuedInvoices   = invoices.filter(i => i.type === 'issued' && isOpen(i))
  const openReceivedInvoices = invoices.filter(i => i.type === 'received' && isOpen(i))

  const activeConcept = form.flow === 'in' && form.isCollection === 'yes' ? 'invoice_collection' : form.concept
  const conceptMeta = TRANSACTION_CONCEPTS[activeConcept]
  const needsInvoice = conceptMeta?.linksInvoice != null
  const invoiceOptions = conceptMeta?.linksInvoice === 'issued' ? openIssuedInvoices : openReceivedInvoices

  const selectInvoice = (invoiceId) => {
    const inv = invoices.find(i => i.id === invoiceId)
    if (!inv) { setForm({ ...form, invoiceId: '' }); return }
    // El abono arranca con el saldo pendiente y toma la moneda de la factura;
    // el usuario puede reducirlo para registrar un pago parcial. El T.C. es el
    // del día del pago (default = T.C. de cierre), puede diferir del de la emisión.
    setForm({
      ...form,
      invoiceId,
      amount: String(inv.saldoPendiente),
      currency: inv.currency,
      tipoCambio: inv.currency === 'USD' ? String(exchangeRate) : '',
      description: `${inv.type === 'issued' ? 'Cobro' : 'Pago'} factura ${inv.serie} - ${inv.contact}`,
    })
  }

  const setFlow = (flow) => setForm({
    ...form, flow, invoiceId: '', category: '',
    isCollection: 'no',
    concept: flow === 'in' ? 'direct_income' : 'operating_expense',
  })

  const setCurrency = (currency) => setForm({
    ...form, currency,
    tipoCambio: currency === 'USD' ? (form.tipoCambio || String(exchangeRate)) : '',
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    addTransaction({
      id: Date.now().toString(),
      date: form.date,
      type: form.flow === 'in' ? 'income' : 'expense',
      concept: activeConcept,
      invoiceId: needsInvoice ? form.invoiceId : null,
      amount: parseFloat(form.amount),
      currency: form.currency,
      tipoCambio: form.currency === 'USD' ? (parseFloat(form.tipoCambio) || exchangeRate) : 1,
      category: conceptMeta.affectsPnL ? form.category : conceptMeta.label,
      account: form.account,
      description: form.description,
    })
    setShowModal(false)
    setForm(emptyForm)
  }

  return (
    <div style={{ maxWidth: '1100px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '28px' }}>
        <div>
          <p style={{ margin: '0 0 4px', fontSize: '12px', fontWeight: '600', color: '#aeaeb2', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Registro</p>
          <h1 style={{ margin: 0, fontSize: '28px', fontWeight: '800', color: '#1d1d1f', letterSpacing: '-0.6px' }}>Transacciones</h1>
        </div>
        <Button onClick={() => setShowModal(true)}><Plus size={15} /> Nueva transacción</Button>
      </div>

      {/* Summary pills */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <TrendStatCard label="Ingresos" icon={<TrendingUp size={15} strokeWidth={2.5} />} value={formatCurrency(periodIncome, 'PEN')} trendPct={incomeTrend.pct} trendSubtitle="Desde el último mes" color="#6DAD93" />
        <TrendStatCard label="Gastos" icon={<TrendingDown size={15} strokeWidth={2.5} />} value={formatCurrency(periodExpense, 'PEN')} trendPct={expenseTrend.pct} trendSubtitle="Desde el último mes" color="#F0C4DD" />
        <TrendStatCard label="Utilidades" icon={<Wallet size={15} strokeWidth={2.5} />} value={formatCurrency(result, 'PEN')} trendPct={resultTrend.pct} trendSubtitle="Desde el último mes" color="#F2EE68" />
        <TrendStatCard
          label="Flujo de caja (neto)" icon={<ArrowLeftRight size={15} strokeWidth={2.5} />} value={formatCurrency(netCashFlow, 'PEN')}
          trendPct={cashFlowTrend.pct} trendSubtitle="Desde el trimestre anterior"
          fallbackLabel={`Q${currentQuarter} en proceso`} color="#A9C3E6"
        />
      </div>

      {/* Toolbar */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '14px', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
          <Search size={14} style={{ position: 'absolute', left: '17px', top: '50%', transform: 'translateY(-50%)', color: '#aeaeb2' }} />
          <input placeholder="Buscar..." value={search} onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', padding: '12px 18px 12px 42px', background: '#fff', border: '1px solid rgba(0,0,0,0.06)', borderRadius: '22px', color: '#1d1d1f', fontSize: '13px', outline: 'none', fontFamily: 'inherit', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }} />
        </div>
        <div style={{ display: 'flex', gap: '4px', background: '#fff', border: '1px solid rgba(0,0,0,0.06)', borderRadius: '22px', padding: '5px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          {filterOptions.map((f) => (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding: '8px 18px', borderRadius: '18px', border: 'none',
              background: filter === f ? '#1d1d1f' : 'transparent',
              color: filter === f ? '#fff' : '#6e6e73',
              fontSize: '13px', fontWeight: '600', cursor: 'pointer', fontFamily: 'inherit',
              boxShadow: filter === f ? '0 2px 8px rgba(0,0,0,0.2)' : 'none',
              transition: 'all 0.18s',
            }}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <Card style={{ padding: 0, overflow: 'hidden', borderRadius: '26px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(0,0,0,0.06)', background: '#f9f9fb' }}>
              {['Fecha', 'Descripción', 'Concepto', 'Categoría', 'Cuenta', 'Monto'].map((h) => (
                <th key={h} style={{ padding: '13px 20px', textAlign: 'left', fontSize: '10px', fontWeight: '700', color: '#aeaeb2', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((tx, i) => (
              <tr key={tx.id}
                style={{ borderBottom: i < filtered.length - 1 ? '1px solid rgba(0,0,0,0.05)' : 'none', transition: 'background 0.1s' }}
                onMouseEnter={(e) => e.currentTarget.style.background = '#f9f9fb'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
              >
                <td style={{ padding: '13px 20px', fontSize: '12px', color: '#aeaeb2', whiteSpace: 'nowrap', fontWeight: '500' }}>{formatDate(tx.date)}</td>
                <td style={{ padding: '13px 20px', fontSize: '13px', color: '#1d1d1f', fontWeight: '600' }}>
                  {tx.description}
                  {tx.invoiceId && <Link2 size={11} style={{ marginLeft: '6px', verticalAlign: '-1px', color: TEXT_INFO }} />}
                </td>
                <td style={{ padding: '13px 20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: '700', color: tx.type === 'income' ? TEXT_POSITIVE : TEXT_NEGATIVE }}>
                    {tx.type === 'income' ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                    {conceptLabel(tx)}
                  </div>
                  {!txAffectsPnL(tx) && (
                    <div style={{ fontSize: '10px', color: '#aeaeb2', fontWeight: '500', marginTop: '2px' }}>No afecta utilidad</div>
                  )}
                </td>
                <td style={{ padding: '13px 20px' }}><Badge variant="muted">{tx.category}</Badge></td>
                <td style={{ padding: '13px 20px', fontSize: '12px', color: '#6e6e73' }}>{tx.account}</td>
                <td style={{ padding: '13px 20px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                  <div style={{ fontSize: '14px', fontWeight: '800', color: tx.type === 'income' ? TEXT_POSITIVE : TEXT_NEGATIVE }}>
                    {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount, tx.currency)}
                  </div>
                  {tx.currency === 'USD' && (
                    <div style={{ fontSize: '10px', color: '#aeaeb2', fontWeight: '500', marginTop: '2px' }}>T.C. {tx.tipoCambio}</div>
                  )}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={6} style={{ padding: '48px', textAlign: 'center', color: '#aeaeb2', fontSize: '14px' }}>No hay transacciones</td></tr>
            )}
          </tbody>
        </table>
      </Card>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Nueva transacción">
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <FormField label="Fecha"><Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required /></FormField>
            <FormField label="Movimiento">
              <Select value={form.flow} onChange={(e) => setFlow(e.target.value)}>
                <option value="in">Entrada (+)</option>
                <option value="out">Salida (−)</option>
              </Select>
            </FormField>
          </div>

          {form.flow === 'in' ? (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <FormField label="¿Es cobro de factura existente?">
                <Select value={form.isCollection} onChange={(e) => setForm({ ...form, isCollection: e.target.value, invoiceId: '', category: '' })}>
                  <option value="no">No</option>
                  <option value="yes">Sí</option>
                </Select>
              </FormField>
              {form.isCollection === 'no' && (
                <FormField label="Concepto">
                  <Select value={form.concept} onChange={(e) => setForm({ ...form, concept: e.target.value, category: '' })}>
                    {conceptsForFlow('in').filter(([key]) => key !== 'invoice_collection').map(([key, c]) => (
                      <option key={key} value={key}>{c.label}</option>
                    ))}
                  </Select>
                </FormField>
              )}
            </div>
          ) : (
            <FormField label="Concepto">
              <Select value={form.concept} onChange={(e) => setForm({ ...form, concept: e.target.value, invoiceId: '', category: '' })}>
                {conceptsForFlow('out').map(([key, c]) => (
                  <option key={key} value={key}>{c.label}</option>
                ))}
              </Select>
            </FormField>
          )}

          {needsInvoice && (
            <FormField label={conceptMeta.linksInvoice === 'issued' ? 'Factura emitida a cobrar' : 'Factura recibida a pagar'}>
              <Select value={form.invoiceId} onChange={(e) => selectInvoice(e.target.value)} required>
                <option value="">Selecciona...</option>
                {invoiceOptions.map((inv) => (
                  <option key={inv.id} value={inv.id}>{inv.serie} · {inv.contact} · saldo {formatCurrency(inv.saldoPendiente, inv.currency)}</option>
                ))}
              </Select>
              {invoiceOptions.length === 0 && (
                <div style={{ fontSize: '11px', color: TEXT_WARNING, marginTop: '6px', fontWeight: '500' }}>
                  No hay facturas {conceptMeta.linksInvoice === 'issued' ? 'emitidas' : 'recibidas'} pendientes. Regístrala primero en Facturas.
                </div>
              )}
              {form.invoiceId && (
                <div style={{ fontSize: '11px', color: '#6e6e73', marginTop: '6px', fontWeight: '500' }}>
                  El monto arranca en el saldo pendiente; redúcelo para registrar un pago parcial.
                </div>
              )}
            </FormField>
          )}

          {/* Impacto del concepto elegido en los módulos */}
          <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', padding: '10px 14px', marginBottom: '14px', background: conceptMeta.affectsPnL ? TINT.positive.bg : TINT.info.bg, border: `1px solid ${conceptMeta.affectsPnL ? TINT.positive.border : TINT.info.border}`, borderRadius: '12px' }}>
            <Info size={13} style={{ flexShrink: 0, marginTop: '1px', color: conceptMeta.affectsPnL ? TEXT_POSITIVE : TEXT_INFO }} />
            <span style={{ fontSize: '12px', color: '#6e6e73', lineHeight: 1.45 }}>{conceptMeta.impact}</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: form.currency === 'USD' ? '2fr 1fr 1fr' : '2fr 1fr', gap: '12px' }}>
            <FormField label="Monto"><Input type="number" placeholder="0.00" min="0" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required /></FormField>
            <FormField label="Moneda">
              <Select value={form.currency} onChange={(e) => setCurrency(e.target.value)} disabled={needsInvoice && !!form.invoiceId}>
                <option value="PEN">Soles (S/)</option>
                <option value="USD">Dólares (US$)</option>
              </Select>
            </FormField>
            {form.currency === 'USD' && (
              <FormField label="T.C. (S/ x US$)">
                <Input type="number" min="0" step="0.001" placeholder={String(exchangeRate)} value={form.tipoCambio} onChange={(e) => setForm({ ...form, tipoCambio: e.target.value })} required />
              </FormField>
            )}
          </div>
          {form.currency === 'USD' && (parseFloat(form.amount) > 0) && (
            <div style={{ fontSize: '11px', color: '#6e6e73', margin: '-6px 0 14px', fontWeight: '500' }}>
              Equivale a {formatCurrency((parseFloat(form.amount) || 0) * (parseFloat(form.tipoCambio) || exchangeRate), 'PEN')} · este T.C. queda registrado en la operación.
            </div>
          )}
          {conceptMeta.affectsPnL && (
            <FormField label="Categoría">
              <Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required>
                <option value="">Selecciona...</option>
                {mockCategories.filter(c => c.type === (form.flow === 'in' ? 'income' : 'expense')).map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
              </Select>
            </FormField>
          )}
          <FormField label="Descripción"><Input placeholder="Ej. Pago cliente ABC" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required /></FormField>
          <FormField label="Cuenta">
            <Select value={form.account} onChange={(e) => setForm({ ...form, account: e.target.value })} required>
              <option value="">Selecciona...</option>
              {accounts.map((a) => <option key={a.id} value={a.name}>{a.name}</option>)}
            </Select>
          </FormField>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
            <Button variant="secondary" onClick={() => setShowModal(false)} type="button">Cancelar</Button>
            <Button type="submit">Guardar</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
