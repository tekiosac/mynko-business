import { AlertCircle, TrendingUp, ShoppingCart } from 'lucide-react'
import { Card, CardHeader, CardTitle } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { TrendStatCard } from '../../components/ui/TrendStatCard'
import { formatCurrency } from '../../lib/utils'
import { getReorderPoint, getStockStatus, getEOQ, ventasDiariasPromedio } from '../../lib/inventory'
import { useInventory } from '../../context/inventoryStore'
import { POSITIVE, NEGATIVE, INFO, TEXT_WARNING, TEXT_INFO } from '../../lib/theme'

const statusConfig = {
  critico: { label: '🔴 Crítico', variant: 'danger' },
  alerta:  { label: '🟠 Alerta',  variant: 'warning' },
  ok:      { label: '🟢 OK',      variant: 'success' },
}

export default function InventoryReplenishment() {
  const { products, movements } = useInventory()

  const rows = products.map((p) => {
    const rop = getReorderPoint(p, movements)
    const status = getStockStatus(p, rop)
    const vProm = ventasDiariasPromedio(movements, p.id)
    const { eoq, factorEstacionalidad } = getEOQ(p, movements)
    return { product: p, rop, status, vProm, eoq, factorEstacionalidad }
  }).sort((a, b) => (a.status === 'ok') - (b.status === 'ok'))

  const needsOrder = rows.filter((r) => r.status !== 'ok')
  const seasonalNow = rows.some((r) => r.factorEstacionalidad > 1)

  return (
    <div style={{ maxWidth: '1160px' }}>
      <div style={{ marginBottom: '28px' }}>
        <p style={{ margin: '0 0 4px', fontSize: '12px', fontWeight: '600', color: '#aeaeb2', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Inventario</p>
        <h1 style={{ margin: 0, fontSize: '28px', fontWeight: '800', color: '#1d1d1f', letterSpacing: '-0.6px' }}>Compras y Reabastecimiento Inteligente</h1>
      </div>

      {seasonalNow && (
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', padding: '12px 16px', marginBottom: '18px', background: 'rgba(242,238,104,0.3)', border: '1px solid rgba(242,238,104,0.6)', borderRadius: '14px' }}>
          <TrendingUp size={15} color={TEXT_WARNING} />
          <span style={{ fontSize: '12.5px', color: TEXT_WARNING, fontWeight: '600' }}>Estás en temporada alta (gratificaciones): la sugerencia de compra ya incluye el factor de estacionalidad.</span>
        </div>
      )}

      {/* Summary */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <TrendStatCard label="Productos por reponer" icon={<AlertCircle size={15} strokeWidth={2.5} />} value={String(needsOrder.length)} color={needsOrder.length > 0 ? NEGATIVE : POSITIVE} />
        <TrendStatCard label="Inversión sugerida de compra" icon={<ShoppingCart size={15} strokeWidth={2.5} />} value={formatCurrency(needsOrder.reduce((s, r) => s + r.eoq * r.product.cup, 0), 'PEN')} color={INFO} />
      </div>

      <Card>
        <CardHeader><CardTitle>Punto de Reposición (ROP) y Cantidad Económica de Pedido (EOQ)</CardTitle></CardHeader>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                {['Producto', 'Stock actual', 'Venta diaria prom.', 'Punto de reposición', 'Estado', 'Sugerencia de compra (EOQ)'].map((h) => (
                  <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: '10px', fontWeight: '700', color: '#aeaeb2', textTransform: 'uppercase', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ product: p, rop, status, vProm, eoq }) => {
                const cfg = statusConfig[status]
                return (
                  <tr key={p.id} style={{ borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                    <td style={{ padding: '13px 14px' }}>
                      <div style={{ fontSize: '13px', fontWeight: '700', color: '#1d1d1f' }}>{p.name}</div>
                      <div style={{ fontSize: '10px', color: '#aeaeb2', fontWeight: '600', marginTop: '2px' }}>{p.sku}</div>
                    </td>
                    <td style={{ padding: '13px 14px', fontSize: '13px', fontWeight: '700', color: '#1d1d1f' }}>{p.stockActual} u.</td>
                    <td style={{ padding: '13px 14px', fontSize: '13px', color: '#6e6e73' }}>{vProm.toFixed(2)} u./día</td>
                    <td style={{ padding: '13px 14px', fontSize: '13px', fontWeight: '600', color: '#1d1d1f' }}>{rop.toFixed(1)} u.</td>
                    <td style={{ padding: '13px 14px' }}><Badge variant={cfg.variant}>{cfg.label}</Badge></td>
                    <td style={{ padding: '13px 14px' }}>
                      {status === 'ok' ? (
                        <span style={{ fontSize: '12px', color: '#aeaeb2', fontWeight: '500' }}>Stock saludable</span>
                      ) : eoq > 0 ? (
                        <span style={{ fontSize: '13px', fontWeight: '700', color: TEXT_INFO }}>Pide {eoq} u. · {formatCurrency(eoq * p.cup, 'PEN')}</span>
                      ) : (
                        <span style={{ fontSize: '12px', color: '#aeaeb2', fontWeight: '500' }}>Sin ventas recientes — revisar manualmente</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
