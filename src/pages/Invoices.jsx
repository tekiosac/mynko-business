import { useState } from 'react'
import { Plus, AlertTriangle, Clock, CheckCircle, Search, Link2, XCircle } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { TrendStatCard } from '../components/ui/TrendStatCard'
import { Modal, FormField, Input, Select } from '../components/ui/Modal'
import { formatCurrency, formatDate, daysUntil, toBase } from '../lib/utils'
import { estadoMap, isOverdue, isOpen, computeIgv } from '../lib/invoices'
import { mockContacts } from '../data/mockData'
import { useFinance } from '../context/financeStore'
import { useInventory } from '../context/inventoryStore'
import { POSITIVE, NEGATIVE, WARNING, INFO, BRAND_DARK, TEXT_POSITIVE, TEXT_NEGATIVE, TEXT_WARNING, TEXT_INFO } from '../lib/theme'

const tabs = ['Todas', 'Emitidas', 'Recibidas']
const today = () => new Date().toISOString().slice(0, 10)

const emptyForm = { serie: '', contact: '', ruc: '', type: 'issued', currency: 'PEN', tipoCambio: '', subtotal: '', igv: '', date: '', dueDate: '' }

export default function Invoices() {
  const { invoices, accounts, exchangeRate, addInvoice, anularInvoice, payInvoice } = useFinance()
  const { products, registrarEntrada, registrarSalida } = useInventory()
  const [tab, setTab] = useState('Todas')
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [useLines, setUseLines] = useState(false)
  const [lines, setLines] = useState([])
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

  const linesSubtotal = lines.reduce((s, l) => s + (parseFloat(l.cantidad) || 0) * (parseFloat(l.precio) || 0), 0)
  const effectiveSubtotal = useLines ? linesSubtotal : (parseFloat(form.subtotal) || 0)
  const igvPreview = computeIgv(effectiveSubtotal)
  const totalPreview = effectiveSubtotal + (useLines || form.igv === '' ? igvPreview : parseFloat(form.igv) || 0)

  const selectContact = (name) => {
    const c = mockContacts.find((x) => x.name === name)
    setForm((f) => ({ ...f, contact: name, ruc: c?.ruc || '' }))
  }

  const addLine = () => setLines((prev) => [...prev, { productId: '', cantidad: '', precio: '' }])
  const removeLine = (i) => setLines((prev) => prev.filter((_, idx) => idx !== i))
  const updateLine = (i, patch) => setLines((prev) => prev.map((l, idx) => (idx === i ? { ...l, ...patch } : l)))
  const selectLineProduct = (i, productId) => {
    const p = products.find((x) => x.id === productId)
    const suggested = form.type === 'received' ? p?.cup : p?.precioVenta
    updateLine(i, { productId, precio: suggested != null ? String(suggested) : '' })
  }
  const toggleUseLines = (checked) => {
    setUseLines(checked)
    if (checked && lines.length === 0) addLine()
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const subtotal = useLines ? linesSubtotal : (parseFloat(form.subtotal) || 0)
    const igv = useLines ? computeIgv(subtotal) : (form.igv === '' ? computeIgv(subtotal) : parseFloat(form.igv) || 0)
    const invoiceId = Date.now().toString()
    const tipoCambio = form.currency === 'USD' ? (parseFloat(form.tipoCambio) || exchangeRate) : 1
    addInvoice({
      id: invoiceId,
      serie: form.serie, contact: form.contact, ruc: form.ruc, type: form.type,
      currency: form.currency, tipoCambio,
      subtotal, igv, total: +(subtotal + igv).toFixed(2),
      date: form.date, dueDate: form.dueDate,
    })

    // Vincula las líneas de producto con el inventario: la compra entra a
    // stock (recalcula CUP) y la venta descuenta al CUP vigente (COGS).
    if (useLines) {
      for (const l of lines) {
        const cantidad = parseFloat(l.cantidad) || 0
        if (!l.productId || cantidad <= 0) continue
        if (form.type === 'received') {
          registrarEntrada({
            productId: l.productId, cantidad,
            costoUnitario: toBase(parseFloat(l.precio) || 0, form.currency, tipoCambio),
            fecha: form.date, motivo: `Compra factura ${form.serie}`, refInvoiceId: invoiceId,
          })
        } else {
          registrarSalida({
            productId: l.productId, cantidad,
            fecha: form.date, motivo: `Venta factura ${form.serie}`, refInvoiceId: invoiceId,
          })
        }
      }
    }

    setShowModal(false)
    setForm(emptyForm)
    setLines([])
    setUseLines(false)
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
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <TrendStatCard label="Por cobrar" icon={<Clock size={15} strokeWidth={2.5} />} value={formatCurrency(totalReceivable, 'PEN')} color={WARNING} />
        <TrendStatCard label="Por pagar" icon={<Clock size={15} strokeWidth={2.5} />} value={formatCurrency(totalPayable, 'PEN')} color={INFO} />
        <TrendStatCard label="Vencidas" icon={totalOverdue > 0 ? <AlertTriangle size={15} strokeWidth={2.5} /> : <CheckCircle size={15} strokeWidth={2.5} />} value={`${totalOverdue} ${totalOverdue === 1 ? 'factura' : 'facturas'}`} color={totalOverdue > 0 ? NEGATIVE : POSITIVE} />
      </div>

      {/* Toolbar */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '14px', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: '3px', background: '#fff', border: '1px solid rgba(0,0,0,0.09)', borderRadius: '12px', padding: '4px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          {tabs.map((t) => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding: '7px 16px', borderRadius: '9px', border: 'none',
              background: tab === t ? BRAND_DARK : 'transparent',
              color: tab === t ? '#fff' : '#6e6e73',
              fontSize: '13px', fontWeight: '600', cursor: 'pointer', fontFamily: 'inherit',
              boxShadow: tab === t ? '0 2px 8px rgba(0,0,0,0.2)' : 'none',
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
                  <td style={{ padding: '13px 16px', fontSize: '13px', fontWeight: '700', color: BRAND_DARK, whiteSpace: 'nowrap' }}>
                    {inv.serie}
                    {inv.currency === 'USD' && <span style={{ marginLeft: '6px', fontSize: '10px', fontWeight: '700', color: TEXT_INFO }}>USD</span>}
                    {inv.currency === 'USD' && <div style={{ fontSize: '10px', color: '#aeaeb2', fontWeight: '500', marginTop: '2px' }}>T.C. {inv.tipoCambio}</div>}
                  </td>
                  <td style={{ padding: '13px 16px', fontSize: '13px', fontWeight: '600', color: '#1d1d1f' }}>
                    {inv.contact}
                    <div style={{ fontSize: '10px', color: '#aeaeb2', fontWeight: '500', marginTop: '2px' }}>RUC {inv.ruc}</div>
                  </td>
                  <td style={{ padding: '13px 16px' }}><Badge variant={inv.type === 'issued' ? 'default' : 'muted'}>{inv.type === 'issued' ? 'Emitida' : 'Recibida'}</Badge></td>
                  <td style={{ padding: '13px 16px', whiteSpace: 'nowrap' }}>
                    <div style={{ fontSize: '12px', fontWeight: '600', color: overdue ? TEXT_NEGATIVE : inv.estado !== 'pagada' && days <= 7 ? TEXT_WARNING : '#6e6e73' }}>
                      {formatDate(inv.dueDate)}
                      {isOpen(inv) && <div style={{ fontSize: '10px', fontWeight: '500', marginTop: '2px', opacity: 0.85 }}>{days < 0 ? `Hace ${Math.abs(days)}d` : days === 0 ? 'Hoy' : `En ${days}d`}</div>}
                    </div>
                  </td>
                  <td style={{ padding: '13px 16px', fontSize: '13px', fontWeight: '700', color: '#1d1d1f', whiteSpace: 'nowrap' }}>{formatCurrency(inv.total, inv.currency)}</td>
                  <td style={{ padding: '13px 16px', fontSize: '13px', fontWeight: '800', color: inv.saldoPendiente > 0 ? TEXT_NEGATIVE : TEXT_POSITIVE, whiteSpace: 'nowrap' }}>{formatCurrency(inv.saldoPendiente, inv.currency)}</td>
                  <td style={{ padding: '13px 16px' }}>
                    <Badge variant={overdue ? 'danger' : variant}>{overdue ? 'Vencida' : label}</Badge>
                  </td>
                  <td style={{ padding: '13px 16px' }}>
                    {isOpen(inv) && (
                      <div style={{ display: 'flex', gap: '6px', whiteSpace: 'nowrap' }}>
                        <button onClick={() => openPayModal(inv)}
                          style={{ display: 'flex', alignItems: 'center', gap: '5px', background: 'rgba(109,173,147,0.14)', border: '1px solid rgba(109,173,147,0.35)', borderRadius: '9px', padding: '5px 11px', cursor: 'pointer', color: TEXT_POSITIVE, fontSize: '11px', fontWeight: '700', fontFamily: 'inherit', transition: 'all 0.15s' }}
                          onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(109,173,147,0.24)'}
                          onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(109,173,147,0.14)'}
                        >
                          <Link2 size={11} /> Vincular pago
                        </button>
                        <button onClick={() => anularInvoice(inv.id)} title="Anular factura"
                          style={{ display: 'flex', alignItems: 'center', background: 'none', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '9px', padding: '5px 8px', cursor: 'pointer', color: '#aeaeb2', fontFamily: 'inherit', transition: 'all 0.15s' }}
                          onMouseEnter={(e) => e.currentTarget.style.color = TEXT_NEGATIVE}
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '2px 0 14px' }}>
            <input type="checkbox" id="useLines" checked={useLines} onChange={(e) => toggleUseLines(e.target.checked)} style={{ width: '15px', height: '15px', accentColor: BRAND_DARK, cursor: 'pointer' }} />
            <label htmlFor="useLines" style={{ fontSize: '12px', fontWeight: '600', color: '#6e6e73', cursor: 'pointer' }}>Vincular productos de inventario</label>
          </div>

          {useLines ? (
            <div style={{ marginBottom: '14px' }}>
              {lines.map((l, i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '2fr 0.7fr 0.9fr auto', gap: '8px', marginBottom: '8px', alignItems: 'center' }}>
                  <Select value={l.productId} onChange={(e) => selectLineProduct(i, e.target.value)} required>
                    <option value="">Producto...</option>
                    {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </Select>
                  <Input type="number" placeholder="Cant." min="0" step="1" value={l.cantidad} onChange={(e) => updateLine(i, { cantidad: e.target.value })} required />
                  <Input type="number" placeholder="P. unit." min="0" step="0.01" value={l.precio} onChange={(e) => updateLine(i, { precio: e.target.value })} required />
                  <button type="button" onClick={() => removeLine(i)} title="Quitar línea"
                    style={{ display: 'flex', alignItems: 'center', background: 'none', border: 'none', cursor: 'pointer', color: '#aeaeb2', padding: '4px' }}>
                    <XCircle size={16} />
                  </button>
                </div>
              ))}
              <button type="button" onClick={addLine} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: '1px dashed rgba(0,0,0,0.16)', borderRadius: '10px', padding: '8px 12px', cursor: 'pointer', color: BRAND_DARK, fontSize: '12px', fontWeight: '700', fontFamily: 'inherit' }}>
                <Plus size={13} /> Agregar línea
              </button>
              <div style={{ fontSize: '11px', color: '#6e6e73', marginTop: '8px', lineHeight: 1.4 }}>
                {form.type === 'received'
                  ? 'Cada línea entra al inventario y recalcula el CUP por promedio ponderado.'
                  : 'Cada línea descuenta stock al CUP vigente y se reconoce como Costo de Ventas.'}
              </div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <FormField label="Subtotal"><Input type="number" placeholder="0.00" min="0" step="0.01" value={form.subtotal} onChange={(e) => setForm({ ...form, subtotal: e.target.value, igv: '' })} required /></FormField>
              <FormField label="IGV (18%)"><Input type="number" placeholder="0.00" min="0" step="0.01" value={form.igv === '' ? (form.subtotal ? String(igvPreview) : '') : form.igv} onChange={(e) => setForm({ ...form, igv: e.target.value })} /></FormField>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', marginBottom: '14px', background: 'rgba(0,0,0,0.04)', border: '1px solid rgba(0,0,0,0.08)', borderRadius: '12px' }}>
            <span style={{ fontSize: '12px', fontWeight: '600', color: '#6e6e73' }}>Total</span>
            <span style={{ fontSize: '18px', fontWeight: '800', color: BRAND_DARK }}>{formatCurrency(totalPreview, form.currency)}</span>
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
                <span>Saldo pendiente: <strong style={{ color: TEXT_NEGATIVE }}>{formatCurrency(payTarget.saldoPendiente, payTarget.currency)}</strong></span>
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
