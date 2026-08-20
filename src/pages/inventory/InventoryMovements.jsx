import { useState } from 'react'
import { ArrowDownCircle, ArrowUpCircle, Settings2, Search } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Modal, FormField, Input, Select } from '../../components/ui/Modal'
import { formatCurrency, formatDate } from '../../lib/utils'
import { useInventory } from '../../context/inventoryStore'

const today = () => new Date().toISOString().slice(0, 10)

const tipoConfig = {
  entrada:        { label: 'Entrada',       variant: 'success', sign: '+' },
  salida:         { label: 'Salida',        variant: 'blue',    sign: '−' },
  ajuste_entrada: { label: 'Ajuste (+)',    variant: 'default', sign: '+' },
  ajuste_salida:  { label: 'Ajuste (−)',    variant: 'warning', sign: '−' },
}

const emptyEntrada = { productId: '', cantidad: '', costoUnitario: '', fecha: today(), motivo: '' }
const emptySalida = { productId: '', cantidad: '', fecha: today(), motivo: '' }
const emptyAjuste = { productId: '', cantidad: '', direccion: 'salida', costoUnitario: '', fecha: today(), motivo: '' }

export default function InventoryMovements() {
  const { products, movements, registrarEntrada, registrarSalida, registrarAjuste } = useInventory()
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(null) // 'entrada' | 'salida' | 'ajuste' | null
  const [entradaForm, setEntradaForm] = useState(emptyEntrada)
  const [salidaForm, setSalidaForm] = useState(emptySalida)
  const [ajusteForm, setAjusteForm] = useState(emptyAjuste)

  const productName = (id) => products.find((p) => p.id === id)?.name || '—'
  const sorted = [...movements].sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
  const filtered = sorted.filter((m) => productName(m.productId).toLowerCase().includes(search.toLowerCase()))

  const closeAll = () => { setModal(null); setEntradaForm(emptyEntrada); setSalidaForm(emptySalida); setAjusteForm(emptyAjuste) }

  const submitEntrada = (e) => {
    e.preventDefault()
    registrarEntrada({
      productId: entradaForm.productId, cantidad: parseFloat(entradaForm.cantidad) || 0,
      costoUnitario: parseFloat(entradaForm.costoUnitario) || 0, fecha: entradaForm.fecha,
      motivo: entradaForm.motivo || 'Compra',
    })
    closeAll()
  }

  const submitSalida = (e) => {
    e.preventDefault()
    registrarSalida({
      productId: salidaForm.productId, cantidad: parseFloat(salidaForm.cantidad) || 0,
      fecha: salidaForm.fecha, motivo: salidaForm.motivo || 'Venta',
    })
    closeAll()
  }

  const submitAjuste = (e) => {
    e.preventDefault()
    registrarAjuste({
      productId: ajusteForm.productId, cantidad: parseFloat(ajusteForm.cantidad) || 0,
      direccion: ajusteForm.direccion, costoUnitario: parseFloat(ajusteForm.costoUnitario) || undefined,
      fecha: ajusteForm.fecha, motivo: ajusteForm.motivo || (ajusteForm.direccion === 'salida' ? 'Merma' : 'Balance inicial'),
    })
    closeAll()
  }

  return (
    <div style={{ maxWidth: '1160px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '28px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <p style={{ margin: '0 0 4px', fontSize: '12px', fontWeight: '600', color: '#aeaeb2', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Inventario</p>
          <h1 style={{ margin: 0, fontSize: '28px', fontWeight: '800', color: '#1d1d1f', letterSpacing: '-0.6px' }}>Movimientos</h1>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <Button variant="secondary" onClick={() => setModal('entrada')}><ArrowDownCircle size={15} /> Entrada</Button>
          <Button variant="secondary" onClick={() => setModal('salida')}><ArrowUpCircle size={15} /> Salida</Button>
          <Button variant="secondary" onClick={() => setModal('ajuste')}><Settings2 size={15} /> Ajuste manual</Button>
        </div>
      </div>

      <div style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.07)', borderRadius: '16px', padding: '12px 16px', marginBottom: '18px', fontSize: '12px', color: '#6e6e73', lineHeight: 1.5 }}>
        Las entradas y salidas también se generan automáticamente al vincular productos a una <strong>Factura Recibida</strong> (compra) o <strong>Factura Emitida</strong> (venta) en el módulo de Facturas.
      </div>

      {/* Toolbar */}
      <div style={{ position: 'relative', marginBottom: '14px', maxWidth: '360px' }}>
        <Search size={14} style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', color: '#aeaeb2' }} />
        <input placeholder="Buscar por producto..." value={search} onChange={(e) => setSearch(e.target.value)}
          style={{ width: '100%', padding: '10px 14px 10px 38px', background: '#fff', border: '1px solid rgba(0,0,0,0.09)', borderRadius: '12px', color: '#1d1d1f', fontSize: '13px', outline: 'none', fontFamily: 'inherit', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }} />
      </div>

      {/* Table */}
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(0,0,0,0.06)', background: '#f9f9fb' }}>
              {['Fecha', 'Producto', 'Tipo', 'Cantidad', 'CUP unitario', 'Valor', 'Motivo'].map((h) => (
                <th key={h} style={{ padding: '13px 16px', textAlign: 'left', fontSize: '10px', fontWeight: '700', color: '#aeaeb2', textTransform: 'uppercase', letterSpacing: '0.08em', whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((m, i) => {
              const cfg = tipoConfig[m.tipo]
              return (
                <tr key={m.id}
                  style={{ borderBottom: i < filtered.length - 1 ? '1px solid rgba(0,0,0,0.05)' : 'none', transition: 'background 0.1s' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#f9f9fb'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '13px 16px', fontSize: '12px', color: '#6e6e73', whiteSpace: 'nowrap' }}>{formatDate(m.fecha)}</td>
                  <td style={{ padding: '13px 16px', fontSize: '13px', fontWeight: '600', color: '#1d1d1f' }}>{productName(m.productId)}</td>
                  <td style={{ padding: '13px 16px' }}><Badge variant={cfg.variant}>{cfg.label}</Badge></td>
                  <td style={{ padding: '13px 16px', fontSize: '13px', fontWeight: '700', color: '#1d1d1f' }}>{cfg.sign}{m.cantidad} u.</td>
                  <td style={{ padding: '13px 16px', fontSize: '13px', color: '#6e6e73' }}>{formatCurrency(m.cupUnitario, 'PEN')}</td>
                  <td style={{ padding: '13px 16px', fontSize: '13px', fontWeight: '700', color: '#1d1d1f' }}>{formatCurrency(m.cantidad * m.cupUnitario, 'PEN')}</td>
                  <td style={{ padding: '13px 16px', fontSize: '12px', color: '#6e6e73' }}>{m.motivo}</td>
                </tr>
              )
            })}
            {filtered.length === 0 && <tr><td colSpan={7} style={{ padding: '48px', textAlign: 'center', color: '#aeaeb2', fontSize: '14px' }}>Sin movimientos</td></tr>}
          </tbody>
        </table>
      </Card>

      {/* Entrada */}
      <Modal isOpen={modal === 'entrada'} onClose={closeAll} title="Registrar entrada (compra)">
        <form onSubmit={submitEntrada}>
          <FormField label="Producto">
            <Select value={entradaForm.productId} onChange={(e) => setEntradaForm({ ...entradaForm, productId: e.target.value })} required>
              <option value="">Selecciona...</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
            </Select>
          </FormField>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <FormField label="Cantidad"><Input type="number" min="0" step="1" value={entradaForm.cantidad} onChange={(e) => setEntradaForm({ ...entradaForm, cantidad: e.target.value })} required /></FormField>
            <FormField label="Costo unitario de compra"><Input type="number" min="0" step="0.01" value={entradaForm.costoUnitario} onChange={(e) => setEntradaForm({ ...entradaForm, costoUnitario: e.target.value })} required /></FormField>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <FormField label="Fecha"><Input type="date" value={entradaForm.fecha} onChange={(e) => setEntradaForm({ ...entradaForm, fecha: e.target.value })} required /></FormField>
            <FormField label="Motivo"><Input placeholder="Compra a proveedor" value={entradaForm.motivo} onChange={(e) => setEntradaForm({ ...entradaForm, motivo: e.target.value })} /></FormField>
          </div>
          <div style={{ fontSize: '11px', color: '#6e6e73', margin: '-6px 0 14px', lineHeight: 1.4 }}>
            El CUP del producto se recalcula automáticamente por promedio ponderado.
          </div>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <Button variant="secondary" onClick={closeAll} type="button">Cancelar</Button>
            <Button type="submit">Registrar entrada</Button>
          </div>
        </form>
      </Modal>

      {/* Salida */}
      <Modal isOpen={modal === 'salida'} onClose={closeAll} title="Registrar salida (venta)">
        <form onSubmit={submitSalida}>
          <FormField label="Producto">
            <Select value={salidaForm.productId} onChange={(e) => setSalidaForm({ ...salidaForm, productId: e.target.value })} required>
              <option value="">Selecciona...</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.sku}) — {p.stockActual} u. disp.</option>)}
            </Select>
          </FormField>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <FormField label="Cantidad"><Input type="number" min="0" step="1" value={salidaForm.cantidad} onChange={(e) => setSalidaForm({ ...salidaForm, cantidad: e.target.value })} required /></FormField>
            <FormField label="Fecha"><Input type="date" value={salidaForm.fecha} onChange={(e) => setSalidaForm({ ...salidaForm, fecha: e.target.value })} required /></FormField>
          </div>
          <FormField label="Motivo"><Input placeholder="Venta mostrador" value={salidaForm.motivo} onChange={(e) => setSalidaForm({ ...salidaForm, motivo: e.target.value })} /></FormField>
          <div style={{ fontSize: '11px', color: '#6e6e73', margin: '-6px 0 14px', lineHeight: 1.4 }}>
            Descuenta stock al CUP vigente y se reconoce como Costo de Ventas del periodo.
          </div>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <Button variant="secondary" onClick={closeAll} type="button">Cancelar</Button>
            <Button type="submit">Registrar salida</Button>
          </div>
        </form>
      </Modal>

      {/* Ajuste */}
      <Modal isOpen={modal === 'ajuste'} onClose={closeAll} title="Ajuste manual">
        <form onSubmit={submitAjuste}>
          <FormField label="Producto">
            <Select value={ajusteForm.productId} onChange={(e) => setAjusteForm({ ...ajusteForm, productId: e.target.value })} required>
              <option value="">Selecciona...</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
            </Select>
          </FormField>
          <FormField label="Tipo de ajuste">
            <Select value={ajusteForm.direccion} onChange={(e) => setAjusteForm({ ...ajusteForm, direccion: e.target.value })}>
              <option value="salida">Merma / robo / autoconsumo (resta stock)</option>
              <option value="entrada">Balance inicial / corrección (suma stock)</option>
            </Select>
          </FormField>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <FormField label="Cantidad"><Input type="number" min="0" step="1" value={ajusteForm.cantidad} onChange={(e) => setAjusteForm({ ...ajusteForm, cantidad: e.target.value })} required /></FormField>
            <FormField label="Fecha"><Input type="date" value={ajusteForm.fecha} onChange={(e) => setAjusteForm({ ...ajusteForm, fecha: e.target.value })} required /></FormField>
          </div>
          {ajusteForm.direccion === 'entrada' && (
            <FormField label="Costo unitario (opcional, recalcula CUP)"><Input type="number" min="0" step="0.01" value={ajusteForm.costoUnitario} onChange={(e) => setAjusteForm({ ...ajusteForm, costoUnitario: e.target.value })} /></FormField>
          )}
          <FormField label="Motivo"><Input placeholder={ajusteForm.direccion === 'salida' ? 'Merma en almacén' : 'Balance inicial'} value={ajusteForm.motivo} onChange={(e) => setAjusteForm({ ...ajusteForm, motivo: e.target.value })} /></FormField>
          <div style={{ fontSize: '11px', color: '#6e6e73', margin: '-6px 0 14px', lineHeight: 1.4 }}>
            Los ajustes no afectan el Costo de Ventas: son una pérdida o corrección de stock, no una venta.
          </div>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <Button variant="secondary" onClick={closeAll} type="button">Cancelar</Button>
            <Button type="submit">Registrar ajuste</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
