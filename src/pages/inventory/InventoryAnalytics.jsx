import { RefreshCw, Clock, PieChart as PieIcon } from 'lucide-react'
import { Card, CardHeader, CardTitle } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { TrendStatCard } from '../../components/ui/TrendStatCard'
import { formatCurrency } from '../../lib/utils'
import { valorInventario, getRotacionInventario, getDiasPermanencia, getClasificacionABC } from '../../lib/inventory'
import { useInventory } from '../../context/inventoryStore'
import { INFO, WARNING } from '../../lib/theme'

const claseConfig = {
  A: { variant: 'success', desc: 'Estrella · genera el grueso de tus ingresos, cuida no quedarte sin stock.' },
  B: { variant: 'blue',    desc: 'Intermedio · rotación regular.' },
  C: { variant: 'warning', desc: 'Inmovilizado · dinero atrapado, considera liquidarlo.' },
}

export default function InventoryAnalytics() {
  const { products, movements } = useInventory()

  const costoVentasInventario = movements
    .filter((m) => m.tipo === 'salida')
    .reduce((s, m) => s + m.cantidad * m.cupUnitario, 0)
  const valorActual = valorInventario(products)
  const rotacion = getRotacionInventario(costoVentasInventario, valorActual)
  const dpa = getDiasPermanencia(rotacion)
  const abc = getClasificacionABC(products, movements)
  const clasesCount = { A: abc.filter((r) => r.clase === 'A').length, B: abc.filter((r) => r.clase === 'B').length, C: abc.filter((r) => r.clase === 'C').length }

  return (
    <div style={{ maxWidth: '1160px' }}>
      <div style={{ marginBottom: '28px' }}>
        <p style={{ margin: '0 0 4px', fontSize: '12px', fontWeight: '600', color: '#aeaeb2', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Inventario</p>
        <h1 style={{ margin: 0, fontSize: '28px', fontWeight: '800', color: '#1d1d1f', letterSpacing: '-0.6px' }}>Dashboard de Analytics</h1>
      </div>

      {/* KPIs */}
      <div style={{ display: 'flex', gap: '14px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <TrendStatCard
          label="Rotación de Inventario" icon={<RefreshCw size={15} strokeWidth={2.5} />} value={`${rotacion.toFixed(1)}x`}
          trendSubtitle="Costo de Ventas / Inventario Promedio" color={INFO}
        />
        <TrendStatCard
          label="Días de Permanencia (DPA)" icon={<Clock size={15} strokeWidth={2.5} />} value={dpa == null ? '—' : `${Math.round(dpa)} días`}
          trendSubtitle="Antes de convertirse en efectivo" color={WARNING}
        />
        <Card style={{ flex: 1, minWidth: '220px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <span style={{ fontSize: '12px', fontWeight: '600', color: '#aeaeb2' }}>Clasificación ABC</span>
            <div style={{ width: '34px', height: '34px', borderRadius: '11px', background: 'rgba(0,0,0,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><PieIcon size={16} strokeWidth={2.5} /></div>
          </div>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
            <Badge variant="success">{clasesCount.A} A</Badge>
            <Badge variant="blue">{clasesCount.B} B</Badge>
            <Badge variant="warning">{clasesCount.C} C</Badge>
          </div>
          <div style={{ fontSize: '12px', color: '#6e6e73', fontWeight: '500', lineHeight: 1.45 }}>Según ingresos generados en los últimos 90 días.</div>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Clasificación ABC por producto</CardTitle></CardHeader>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                {['Producto', 'Unidades vendidas (90d)', 'Ingresos generados', '% acumulado', 'Clase'].map((h) => (
                  <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: '10px', fontWeight: '700', color: '#aeaeb2', textTransform: 'uppercase', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {abc.map(({ product: p, unidades, ingresos, pctAcumulado, clase }) => (
                <tr key={p.id} style={{ borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                  <td style={{ padding: '13px 14px' }}>
                    <div style={{ fontSize: '13px', fontWeight: '700', color: '#1d1d1f' }}>{p.name}</div>
                    <div style={{ fontSize: '10px', color: '#aeaeb2', fontWeight: '600', marginTop: '2px' }}>{p.sku}</div>
                  </td>
                  <td style={{ padding: '13px 14px', fontSize: '13px', color: '#6e6e73' }}>{unidades} u.</td>
                  <td style={{ padding: '13px 14px', fontSize: '13px', fontWeight: '700', color: '#1d1d1f' }}>{formatCurrency(ingresos, 'PEN')}</td>
                  <td style={{ padding: '13px 14px', fontSize: '13px', color: '#6e6e73' }}>{(pctAcumulado * 100).toFixed(0)}%</td>
                  <td style={{ padding: '13px 14px' }}><Badge variant={claseConfig[clase].variant}>Clase {clase}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '16px', paddingTop: '14px', borderTop: '1px solid rgba(0,0,0,0.06)' }}>
          {Object.entries(claseConfig).map(([clase, cfg]) => (
            <div key={clase} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Badge variant={cfg.variant}>Clase {clase}</Badge>
              <span style={{ fontSize: '11.5px', color: '#6e6e73' }}>{cfg.desc}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
