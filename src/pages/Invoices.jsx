import { useState } from 'react'
import { Plus, AlertTriangle, Clock, CheckCircle, Search, Link2, XCircle } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Modal, FormField, Input, Select } from '../components/ui/Modal'
import { formatCurrency, formatDate, daysUntil, toBase } from '../lib/utils'
import { estadoMap, isOverdue, isOpen, computeIgv } from '../lib/invoices'
import { mockContacts } from '../data/mockData'
import { useFinance } from '../context/financeStore'

const tabs = ['Todas', 'Emitidas', 'Recibidas']
const today = () => new Date().toISOString().slice(0, 10)

const emptyForm = { serie: '', contact: '', ruc: '', type: 'issued', currency: 'PEN', tipoCambio: '', subtotal: '', igv: '', date: '', dueDate: '' }

export default function Invoices() {
  const { invoices, accounts, exchangeRate, addInvoice, anularInvoice, payInvoice } = useFinance()
  const [tab, setTab] = useState('Todas')
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [payTarget, setPayTarget] = useState(null)
  const [payForm, setPayForm] = useState({ monto: '', fecha: '', account: '', tipoCambio: '' })

  const filtered = invoices.filter((inv) => {
    const matchTab = tab === 'Todas' || (tab === 'Emitidas' ? inv.type === 'issued' : inv.type === 'received')
    const matchSearch = inv.contact.toLowerCase().includes(search.toLowerCase()) || inv.serie.toLowerCase().includes(search.toLowerCase())
    return matchTab && matchSearch
  })

  // Por cobrar / por pagar: saldo pendiente de facturas abiertas, en soles.
  const totalReceivable = invoices.filter(i => i.type === 'issued' && isOpen(i)).reduce((s, i) => s + toBase(i.saldoPendiente, i.currency, exchangeRate), 0)
  const totalPayable    = invoices.filter(i => i.type === 'received' && isOpen(i)).reduce((s, i) => s + toBase(i.saldoPendiente, i.currency, exchangeRate), 0)
  const totalOverdue    = invoices.filter(isOverdue).length

  const igvPreview = computeIgv(parseFloat(form.subtotal) || 0)
  const totalPreview = (parseFloat(form.subtotal) || 0) + (form.igv === '' ? igvPreview : parseFloat(form.igv) || 0)

  const selectContact = (name) => {
    const c = mockContacts.find((x) => x.name === name)
    setForm((f) => ({ ...f, contact: name, ruc: c?.ruc || '' }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const subtotal = parseFloat(form.subtotal) || 0
    const igv = form.igv === '' ? computeIgv(subtotal) : parseFloat(form.igv) || 0
    addInvoice({
      id: Date.now().toString(),
      serie: form.serie, contact: form.contact, ruc: form.ruc, type: form.type,
      currency: form.currency,
      tipoCambio: form.currency === 'USD' ? (parseFloat(form.tipoCambio) || exchangeRate) : 1,
      subtotal, igv, total: +(subtotal + igv).toFixed(2),
      date: form.date, dueDate: form.dueDate,
    })
    setShowModal(false)
    setForm(emptyForm)
  }

  const openPayModal = (inv) => {
    setPayTarget(inv)
    setPayForm({ monto: String(inv.saldoPendiente), fecha: today(), account: accounts[0]?.name || '', tipoCambio: inv.currency === 'USD' ? String(exchangeRate) : '' })
  }

  const submitPayment = (e) => {
    e.preventDefault()
    const monto = Math.min(parseFloat(payForm.monto) || 0, payTarget.saldoPendiente)
    if (monto <= 0) return
    payInvoice({ invoice: payTarget, monto, fecha: payForm.fecha, account: payForm.account, tipoCambio: parseFloat(payForm.tipoCambio) || exchangeRate })
    setPayTarget(null)
  }

  const contactsForType = mockContacts.filter((c) => (form.type === 'issued' ? c.type === 'customer' : c.type === 'supplier'))

  return (
    <div style={{ maxWidth: '1160px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '28px' }}>
        <div>
          <p style={{ margin: '0 0 4px', fontSize: '12px', fontWeight: '600', color: '#aeaeb2', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Gestión</p>
          <h1 style={{ margin: 0, fontSize: '28px', fontWeight: '800', color: '#1d1d1f', letterSpacing: '-0.6px' }}>Facturas</h1>
        </div>
        <Button onClick={() => setShowModal(true)}><Plus size={15} /> Nueva factura</Button>
      </div>

      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '20px' }}>
        {[
          { label: 'Por cobrar', value: formatCurrency(totalReceivable, 'PEN'), color: '#b36200', bg: 'rgba(255,149,0,0.07)', border: 'rgba(255,149,0,0.18)', icon: <Clock size={13} color="#b36200" /> },
          { label: 'Por pagar',  value: formatCurrency(totalPayable, 'PEN'),    color: '#5856d6', bg: 'rgba(88,86,214,0.07)', border: 'rgba(88,86,214,0.15)', icon: <Clock size={13} color="#5856d6" /> },
          { label: 'Vencidas',   value: `${totalOverdue} ${totalOverdue === 1 ? 'factura' : 'facturas'}`, color: totalOverdue > 0 ? '#c0392b' : '#1a8a3c', bg: totalOverdue > 0 ? 'rgba(255,59,48,0.07)' : 'rgba(52,199,89,0.07)', border: totalOverdue > 0 ? 'rgba(255,59,48,0.15)' : 'rgba(52,199,89,0.15)', icon: totalOverdue > 0 ? <AlertTriangle size={13} color="#c0392b" /> : <CheckCircle size={13} color="#1a8a3c" /> },
        ].map(({ label, value, color, bg, border, icon }) => (
          <div key={label} style={{ padding: '20px 22px', background: bg, border: `1px solid ${border}`, borderRadius: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
              {icon}
              <span style={{ fontSize: '11px', color: '#aeaeb2', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</span>
            </div>
            <div style={{ fontSize: '22px', fontWeight: '800', color, letterSpacing: '-0.4px' }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '14px', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: '3px', background: '#fff', border: '1px solid rgba(0,0,0,0.09)', borderRadius: '12px', padding: '4px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          {tabs.map((t) => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding: '7px 16px', borderRadius: '9px', border: 'none',
              background: tab === t ? 'linear-gradient(135deg, #5856d6, #7c6af7)' : 'transparent',
              color: tab === t ? '#fff' : '#6e6e73',
              fontSize: '13px', fontWeight: '600', cursor: 'pointer', fontFamily: 'inherit',
              boxShadow: tab === t ? '0 2px 8px rgba(88,86,214,0.25)' : 'none',
              transition: 'all 0.18s',
            }}>{t}</button>
          ))}
        </div>
        <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
          <Search size={14} style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', color: '#aeaeb2' }} />
          <input placeholder="Buscar por serie o contacto..." value={search} onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', padding: '10px 14px 10px 38px', background: '#fff', border: '1px solid rgba(0,0,0,0.09)', borderRadius: '12px', color: '#1d1d1f', fontSize: '13px', outline: 'none', fontFamily: 'inherit', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }} />
        </div>
      </div>

      {/* Table */}
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(0,0,0,0.06)', background: '#f9f9fb' }}>
              {['Serie', 'Contacto', 'Tipo', 'Vencimiento', 'Total', 'Saldo', 'Estado', ''].map((h) => (
                <th key={h} style={{ padding: '13px 16px', textAlign: 'left', fontSize: '10px', fontWeight: '700', color: '#aeaeb2', textTransform: 'uppercase', letterSpacing: '0.08em', whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((inv, i) => {
              const days = daysUntil(inv.dueDate)
              const overdue = isOverdue(inv)
              const { label, variant } = estadoMap[inv.estado]
              const anulada = inv.estado === 'anulada'
              return (
                <tr key={inv.id}
                  style={{ borderBottom: i < filtered.length - 1 ? '1px solid rgba(0,0,0,0.05)' : 'none', transition: 'background 0.1s', opacity: anulada ? 0.5 : 1 }}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#f9f9fb'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '13px 16px', fontSize: '13px', fontWeight: '700', color: '#5856d6', whiteSpace: 'nowrap' }}>
                    {inv.serie}
                    {inv.currency === 'USD' && <span style={{ marginLeft: '6px', fontSize: '10px', fontWeight: '700', color: '#0055b3' }}>USD</span>}
                    {inv.currency === 'USD' && <div style={{ fontSize: '10px', color: '#aeaeb2', fontWeight: '500', marginTop: '2px' }}>T.C. {inv.tipoCambio}</div>}
                  </td>
                  <td style={{ padding: '13px 16px', fontSize: '13px', fontWeight: '600', color: '#1d1d1f' }}>
                    {inv.contact}
                    <div style={{ fontSize: '10px', color: '#aeaeb2', fontWeight: '500', marginTop: '2px' }}>RUC {inv.ruc}</div>
                  </td>
                  <td style={{ padding: '13px 16px' }}><Badge variant={inv.type === 'issued' ? 'default' : 'muted'}>{inv.type === 'issued' ? 'Emitida' : 'Recibida'}</Badge></td>
                  <td style={{ padding: '13px 16px', whiteSpace: 'nowrap' }}>
                    <div style={{ fontSize: '12px', fontWeight: '600', color: overdue ? '#c0392b' : inv.estado !== 'pagada' && days <= 7 ? '#b36200' : '#6e6e73' }}>
                      {formatDate(inv.dueDate)}
                      {isOpen(inv) && <div style={{ fontSize: '10px', fontWeight: '500', marginTop: '2px', opacity: 0.85 }}>{days < 0 ? `Hace ${Math.abs(days)}d` : days === 0 ? 'Hoy' : `En ${days}d`}</div>}
                    </div>
                  </td>
                  <td style={{ padding: '13px 16px', fontSize: '13px', fontWeight: '700', color: '#1d1d1f', whiteSpace: 'nowrap' }}>{formatCurrency(inv.total, inv.currency)}</td>
                  <td style={{ padding: '13px 16px', fontSize: '13px', fontWeight: '800', color: inv.saldoPendiente > 0 ? '#c0392b' : '#1a8a3c', whiteSpace: 'nowrap' }}>{formatCurrency(inv.saldoPendiente, inv.currency)}</td>
                  <td style={{ padding: '13px 16px' }}>
                    <Badge variant={overdue ? 'danger' : variant}>{overdue ? 'Vencida' : label}</Badge>
                  </td>
                  <td style={{ padding: '13px 16px' }}>
                    {isOpen(inv) && (
                      <div style={{ display: 'flex', gap: '6px', whiteSpace: 'nowrap' }}>
                        <button onClick={() => openPayModal(inv)}
                          style={{ display: 'flex', alignItems: 'center', gap: '5px', background: 'rgba(52,199,89,0.08)', border: '1px solid rgba(52,199,89,0.2)', borderRadius: '9px', padding: '5px 11px', cursor: 'pointer', color: '#1a8a3c', fontSize: '11px', fontWeight: '700', fontFamily: 'inherit', transition: 'all 0.15s' }}
                          onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(52,199,89,0.14)'}
                          onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(52,199,89,0.08)'}
                        >
                          <Link2 size={11} /> Vincular pago
                        </button>
                        <button onClick={() => anularInvoice(inv.id)} title="Anular factura"
                          style={{ display: 'flex', alignItems: 'center', background: 'none', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '9px', padding: '5px 8px', cursor: 'pointer', color: '#aeaeb2', fontFamily: 'inherit', transition: 'all 0.15s' }}
                          onMouseEnter={(e) => e.currentTarget.style.color = '#c0392b'}
                          onMouseLeave={(e) => e.currentTarget.style.color = '#aeaeb2'}
                        >
                          <XCircle size={13} />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              )
            })}
            {filtered.length === 0 && <tr><td colSpan={8} style={{ padding: '48px', textAlign: 'center', color: '#aeaeb2', fontSize: '14px' }}>No hay facturas</td></tr>}
          </tbody>
        </table>
      </Card>

      {/* Nueva factura */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Nueva factura">
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <FormField label="Serie - Número"><Input placeholder="F001-000046" value={form.serie} onChange={(e) => setForm({ ...form, serie: e.target.value })} required /></FormField>
            <FormField label="Tipo"><Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value, contact: '', ruc: '' })}><option value="issued">Emitida (venta)</option><option value="received">Recibida (compra)</option></Select></FormField>
          </div>
          <FormField label={form.type === 'issued' ? 'Cliente' : 'Proveedor'}>
            <Select value={form.contact} onChange={(e) => selectContact(e.target.value)} required>
              <option value="">Selecciona...</option>
              {contactsForType.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
            </Select>
          </FormField>
          <div style={{ display: 'grid', gridTemplateColumns: form.currency === 'USD' ? '2fr 1fr 1fr' : '2fr 1fr', gap: '12px' }}>
            <FormField label="RUC"><Input value={form.ruc} onChange={(e) => setForm({ ...form, ruc: e.target.value })} placeholder="20XXXXXXXXX" required /></FormField>
            <FormField label="Moneda"><Select value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value, tipoCambio: e.target.value === 'USD' ? String(exchangeRate) : '' })}><option value="PEN">Soles (S/)</option><option value="USD">Dólares (US$)</option></Select></FormField>
            {form.currency === 'USD' && (
              <FormField label="T.C. (S/ x US$)"><Input type="number" min="0" step="0.001" placeholder={String(exchangeRate)} value={form.tipoCambio} onChange={(e) => setForm({ ...form, tipoCambio: e.target.value })} required /></FormField>
            )}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <FormField label="Subtotal"><Input type="number" placeholder="0.00" min="0" step="0.01" value={form.subtotal} onChange={(e) => setForm({ ...form, subtotal: e.target.value, igv: '' })} required /></FormField>
            <FormField label="IGV (18%)"><Input type="number" placeholder="0.00" min="0" step="0.01" value={form.igv === '' ? (form.subtotal ? String(igvPreview) : '') : form.igv} onChange={(e) => setForm({ ...form, igv: e.target.value })} /></FormField>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', marginBottom: '14px', background: 'rgba(88,86,214,0.06)', border: '1px solid rgba(88,86,214,0.15)', borderRadius: '12px' }}>
            <span style={{ fontSize: '12px', fontWeight: '600', color: '#6e6e73' }}>Total</span>
            <span style={{ fontSize: '18px', fontWeight: '800', color: '#5856d6' }}>{formatCurrency(totalPreview, form.currency)}</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <FormField label="Fecha emisión"><Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required /></FormField>
            <FormField label="Fecha vencimiento"><Input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} required /></FormField>
          </div>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
            <Button variant="secondary" onClick={() => setShowModal(false)} type="button">Cancelar</Button>
            <Button type="submit">Guardar factura</Button>
          </div>
        </form>
      </Modal>

      {/* Vincular pago */}
      <Modal isOpen={!!payTarget} onClose={() => setPayTarget(null)} title="Vincular pago">
        {payTarget && (
          <form onSubmit={submitPayment}>
            <div style={{ padding: '12px 14px', marginBottom: '16px', background: '#f9f9fb', border: '1px solid rgba(0,0,0,0.06)', borderRadius: '12px' }}>
              <div style={{ fontSize: '13px', fontWeight: '700', color: '#1d1d1f' }}>{payTarget.serie} · {payTarget.contact}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', fontSize: '12px', color: '#6e6e73' }}>
                <span>Total: <strong>{formatCurrency(payTarget.total, payTarget.currency)}</strong></span>
                <span>Saldo pendiente: <strong style={{ color: '#c0392b' }}>{formatCurrency(payTarget.saldoPendiente, payTarget.currency)}</strong></span>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <FormField label={`Monto a pagar (${payTarget.currency})`}>
                <Input type="number" min="0" max={payTarget.saldoPendiente} step="0.01" value={payForm.monto} onChange={(e) => setPayForm({ ...payForm, monto: e.target.value })} required />
              </FormField>
              <FormField label="Fecha de pago"><Input type="date" value={payForm.fecha} onChange={(e) => setPayForm({ ...payForm, fecha: e.target.value })} required /></FormField>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: payTarget.currency === 'USD' ? '1fr 1fr' : '1fr', gap: '12px' }}>
              <FormField label="Cuenta / Caja">
                <Select value={payForm.account} onChange={(e) => setPayForm({ ...payForm, account: e.target.value })} required>
                  <option value="">Selecciona...</option>
                  {accounts.map((a) => <option key={a.id} value={a.name}>{a.name}</option>)}
                </Select>
              </FormField>
              {payTarget.currency === 'USD' && (
                <FormField label="T.C. del pago (S/ x US$)">
                  <Input type="number" min="0" step="0.001" placeholder={String(exchangeRate)} value={payForm.tipoCambio} onChange={(e) => setPayForm({ ...payForm, tipoCambio: e.target.value })} required />
                </FormField>
              )}
            </div>
            {payTarget.currency === 'USD' && (
              <div style={{ fontSize: '11px', color: '#6e6e73', margin: '-6px 0 12px', fontWeight: '500' }}>
                Emitida a T.C. {payTarget.tipoCambio}. El T.C. del pago se registra por separado (base para la futura diferencia de cambio).
              </div>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: '#6e6e73', marginBottom: '14px' }}>
              <Clock size={12} />
              {(parseFloat(payForm.monto) || 0) >= payTarget.saldoPendiente
                ? 'Este pago liquida la factura por completo (estado: Pagada).'
                : 'Pago parcial: la factura quedará en estado Parcial con el saldo restante.'}
            </div>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
              <Button variant="secondary" onClick={() => setPayTarget(null)} type="button">Cancelar</Button>
              <Button type="submit">Registrar pago</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  )
}
