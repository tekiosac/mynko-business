import { useState } from 'react'
import { Plus, Search, Package, AlertTriangle, Layers, Pencil, Trash2 } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { TrendStatCard } from '../../components/ui/TrendStatCard'
import { Modal, FormField, Input } from '../../components/ui/Modal'
import { formatCurrency } from '../../lib/utils'
import { valorInventario, getReorderPoint, getStockStatus } from '../../lib/inventory'
import { useInventory } from '../../context/inventoryStore'
import { POSITIVE, NEGATIVE, INFO, BRAND_DARK, TEXT_NEGATIVE } from '../../lib/theme'

const statusConfig = {
  critico: { label: 'Crítico', variant: 'danger' },
  alerta:  { label: 'Alerta',  variant: 'warning' },
  ok:      { label: 'OK',      variant: 'success' },
}

const emptyForm = { sku: '', name: '', stockActual: '', stockMinimo: '', cup: '', precioVenta: '', leadTimeDias: '', stockSeguridad: '', costoPedido: '', costoMantener: '' }

export default function InventoryCatalog() {
  const { products, movements, addProduct, updateProduct, deleteProduct } = useInventory()
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase())
  )

  const totalValue = valorInventario(products)
  const alertCount = products.filter((p) => getStockStatus(p, getReorderPoint(p, movements)) !== 'ok').length

  const openCreate = () => { setEditing(null); setForm(emptyForm); setShowModal(true) }
  const openEdit = (p) => {
    setEditing(p)
    setForm({
      sku: p.sku, name: p.name, stockActual: String(p.stockActual), stockMinimo: String(p.stockMinimo),
      cup: String(p.cup), precioVenta: String(p.precioVenta), leadTimeDias: String(p.leadTimeDias),
      stockSeguridad: String(p.stockSeguridad), costoPedido: String(p.costoPedido), costoMantener: String(p.costoMantener),
    })
    setShowModal(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const payload = {
      sku: form.sku, name: form.name,
      stockActual: parseFloat(form.stockActual) || 0,
      stockMinimo: parseFloat(form.stockMinimo) || 0,
      cup: parseFloat(form.cup) || 0,
      precioVenta: parseFloat(form.precioVenta) || 0,
      leadTimeDias: parseFloat(form.leadTimeDias) || 0,
      stockSeguridad: parseFloat(form.stockSeguridad) || 0,
      costoPedido: parseFloat(form.costoPedido) || 0,
      costoMantener: parseFloat(form.costoMantener) || 0,
    }
    if (editing) updateProduct(editing.id, payload)
    else addProduct({ id: `p-${Date.now()}`, ...payload })
    setShowModal(false)
    setForm(emptyForm)
  }

  return (
    <div style={{ maxWidth: '1160px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '28px' }}>
        <div>
          <p style={{ margin: '0 0 4px', fontSize: '12px', fontWeight: '600', color: '#aeaeb2', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Inventario</p>
          <h1 style={{ margin: 0, fontSize: '28px', fontWeight: '800', color: '#1d1d1f', letterSpacing: '-0.6px' }}>Catálogo y Valorización</h1>
        </div>
        <Button onClick={openCreate}><Plus size={15} /> Nuevo producto</Button>
      </div>

      {/* Summary */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <TrendStatCard label="Valor total inventario" icon={<Package size={15} strokeWidth={2.5} />} value={formatCurrency(totalValue, 'PEN')} color={POSITIVE} />
        <TrendStatCard label="Productos" icon={<Layers size={15} strokeWidth={2.5} />} value={String(products.length)} color={INFO} />
        <TrendStatCard label="Alertas de stock" icon={<AlertTriangle size={15} strokeWidth={2.5} />} value={`${alertCount} ${alertCount === 1 ? 'producto' : 'productos'}`} color={alertCount > 0 ? NEGATIVE : POSITIVE} />
      </div>

      {/* Toolbar */}
      <div style={{ position: 'relative', marginBottom: '14px', maxWidth: '360px' }}>
        <Search size={14} style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', color: '#aeaeb2' }} />
        <input placeholder="Buscar por SKU o nombre..." value={search} onChange={(e) => setSearch(e.target.value)}
          style={{ width: '100%', padding: '10px 14px 10px 38px', background: '#fff', border: '1px solid rgba(0,0,0,0.09)', borderRadius: '12px', color: '#1d1d1f', fontSize: '13px', outline: 'none', fontFamily: 'inherit', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }} />
      </div>

      {/* Table */}
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(0,0,0,0.06)', background: '#f9f9fb' }}>
              {['SKU / Nombre', 'Stock actual', 'Stock mínimo', 'CUP', 'Precio venta', 'Valor total', 'Estado', ''].map((h) => (
                <th key={h} style={{ padding: '13px 16px', textAlign: 'left', fontSize: '10px', fontWeight: '700', color: '#aeaeb2', textTransform: 'uppercase', letterSpacing: '0.08em', whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((p, i) => {
              const rop = getReorderPoint(p, movements)
              const status = getStockStatus(p, rop)
              const { label, variant } = statusConfig[status]
              return (
                <tr key={p.id}
                  style={{ borderBottom: i < filtered.length - 1 ? '1px solid rgba(0,0,0,0.05)' : 'none', transition: 'background 0.1s' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#f9f9fb'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '13px 16px' }}>
                    <div style={{ fontSize: '13px', fontWeight: '700', color: '#1d1d1f' }}>{p.name}</div>
                    <div style={{ fontSize: '10px', color: '#aeaeb2', fontWeight: '600', marginTop: '2px' }}>{p.sku}</div>
                  </td>
                  <td style={{ padding: '13px 16px', fontSize: '13px', fontWeight: '700', color: '#1d1d1f' }}>{p.stockActual} u.</td>
                  <td style={{ padding: '13px 16px', fontSize: '13px', color: '#6e6e73' }}>{p.stockMinimo} u.</td>
                  <td style={{ padding: '13px 16px', fontSize: '13px', fontWeight: '600', color: '#1d1d1f' }}>{formatCurrency(p.cup, 'PEN')}</td>
                  <td style={{ padding: '13px 16px', fontSize: '13px', color: '#6e6e73' }}>{formatCurrency(p.precioVenta, 'PEN')}</td>
                  <td style={{ padding: '13px 16px', fontSize: '13px', fontWeight: '800', color: '#1d1d1f', whiteSpace: 'nowrap' }}>{formatCurrency(p.stockActual * p.cup, 'PEN')}</td>
                  <td style={{ padding: '13px 16px' }}><Badge variant={variant}>{label}</Badge></td>
                  <td style={{ padding: '13px 16px' }}>
                    <div style={{ display: 'flex', gap: '6px', whiteSpace: 'nowrap' }}>
                      <button onClick={() => openEdit(p)} title="Editar"
                        style={{ display: 'flex', alignItems: 'center', background: 'none', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '9px', padding: '5px 8px', cursor: 'pointer', color: '#aeaeb2', fontFamily: 'inherit', transition: 'all 0.15s' }}
                        onMouseEnter={(e) => e.currentTarget.style.color = BRAND_DARK}
                        onMouseLeave={(e) => e.currentTarget.style.color = '#aeaeb2'}
                      >
                        <Pencil size={13} />
                      </button>
                      <button onClick={() => deleteProduct(p.id)} title="Eliminar"
                        style={{ display: 'flex', alignItems: 'center', background: 'none', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '9px', padding: '5px 8px', cursor: 'pointer', color: '#aeaeb2', fontFamily: 'inherit', transition: 'all 0.15s' }}
                        onMouseEnter={(e) => e.currentTarget.style.color = TEXT_NEGATIVE}
                        onMouseLeave={(e) => e.currentTarget.style.color = '#aeaeb2'}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
            {filtered.length === 0 && <tr><td colSpan={8} style={{ padding: '48px', textAlign: 'center', color: '#aeaeb2', fontSize: '14px' }}>No hay productos</td></tr>}
          </tbody>
        </table>
      </Card>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? 'Editar producto' : 'Nuevo producto'}>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '12px' }}>
            <FormField label="SKU"><Input placeholder="MOU-001" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} required /></FormField>
            <FormField label="Nombre"><Input placeholder="Mouse inalámbrico" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></FormField>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <FormField label="Stock actual (unidades)"><Input type="number" min="0" step="1" value={form.stockActual} onChange={(e) => setForm({ ...form, stockActual: e.target.value })} required /></FormField>
            <FormField label="Stock mínimo (unidades)"><Input type="number" min="0" step="1" value={form.stockMinimo} onChange={(e) => setForm({ ...form, stockMinimo: e.target.value })} required /></FormField>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <FormField label="Costo Unitario Promedio (CUP)"><Input type="number" min="0" step="0.01" value={form.cup} onChange={(e) => setForm({ ...form, cup: e.target.value })} required /></FormField>
            <FormField label="Precio de venta sugerido"><Input type="number" min="0" step="0.01" value={form.precioVenta} onChange={(e) => setForm({ ...form, precioVenta: e.target.value })} required /></FormField>
          </div>
          <div style={{ padding: '10px 14px', marginBottom: '14px', background: 'rgba(0,0,0,0.04)', border: '1px solid rgba(0,0,0,0.08)', borderRadius: '12px', fontSize: '11px', color: '#6e6e73', fontWeight: '600' }}>
            Parámetros para Reabastecimiento (Punto de Reposición y EOQ)
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <FormField label="Tiempo de entrega proveedor (días)"><Input type="number" min="0" step="1" value={form.leadTimeDias} onChange={(e) => setForm({ ...form, leadTimeDias: e.target.value })} required /></FormField>
            <FormField label="Stock de seguridad (unidades)"><Input type="number" min="0" step="1" value={form.stockSeguridad} onChange={(e) => setForm({ ...form, stockSeguridad: e.target.value })} required /></FormField>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <FormField label="Costo de pedido (S)"><Input type="number" min="0" step="0.01" value={form.costoPedido} onChange={(e) => setForm({ ...form, costoPedido: e.target.value })} required /></FormField>
            <FormField label="Costo de mantener 1 u./mes (H)"><Input type="number" min="0" step="0.01" value={form.costoMantener} onChange={(e) => setForm({ ...form, costoMantener: e.target.value })} required /></FormField>
          </div>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
            <Button variant="secondary" onClick={() => setShowModal(false)} type="button">Cancelar</Button>
            <Button type="submit">{editing ? 'Guardar cambios' : 'Crear producto'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
