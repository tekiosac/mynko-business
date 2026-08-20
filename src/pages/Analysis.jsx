import { TrendingUp, AlertTriangle, Wind, Scale, PieChart as PieIcon, ArrowLeftRight, Target } from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts'
import { Card, CardHeader, CardTitle } from '../components/ui/Card'
import { formatCurrency, getFinancialTotals } from '../lib/utils'
import {
  getLiquidity, getIncomeStatement, getPPC, getPPP, getROA, buildInsights, HEALTHY_ADMIN_PCT,
} from '../lib/analysis'
import { valorInventario } from '../lib/inventory'
import { mockCashFlow } from '../data/mockData'
import { useFinance } from '../context/financeStore'
import { useInventory } from '../context/inventoryStore'
import { POSITIVE, NEGATIVE, WARNING, INFO, BRAND_DARK, TEXT_POSITIVE, TEXT_NEGATIVE, TEXT_WARNING, TINT } from '../lib/theme'

const toneColor = { good: TEXT_POSITIVE, warn: TEXT_WARNING, bad: TEXT_NEGATIVE }
const toneDot   = { good: POSITIVE, warn: WARNING, bad: NEGATIVE }
const toneBg    = { good: TINT.positive.bg, warn: TINT.warning.bg, bad: TINT.negative.bg }
const toneBorder= { good: TINT.positive.border, warn: TINT.warning.border, bad: TINT.negative.border }

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.08)', borderRadius: '14px', padding: '12px 16px', boxShadow: '0 8px 24px rgba(0,0,0,0.1)' }}>
      {label && <p style={{ margin: '0 0 8px', fontWeight: '700', color: '#1d1d1f', fontSize: '13px' }}>{label}</p>}
      {payload.map((p) => (
        <p key={p.name} style={{ margin: '3px 0', fontSize: '12px', color: p.color || p.payload?.color, fontWeight: '600' }}>
          {p.name}: {formatCurrency(p.value, 'PEN')}
        </p>
      ))}
    </div>
  )
}

export default function Analysis() {
  const today = new Date().toLocaleDateString('es-PE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
  const { accounts, transactions, invoices, payments, exchangeRate } = useFinance()
  const { products, movements } = useInventory()

  const { totalAssets } = getFinancialTotals(accounts, exchangeRate, valorInventario(products))
  const liquidity = getLiquidity(accounts, exchangeRate)
  const income = getIncomeStatement(invoices, transactions, movements, exchangeRate)
  const ppc = getPPC(invoices, payments)
  const ppp = getPPP(invoices, payments)
  const roa = getROA(income.utilidadNeta, totalAssets)
  const insights = buildInsights({ liquidity, income, ppc, ppp }, (v) => formatCurrency(v, 'PEN'))

  const vertical = [
    { name: 'Costo de Ventas', value: income.costoVentas, color: WARNING },
    { name: 'Gastos Administrativos', value: income.gastosAdmin, color: NEGATIVE },
    { name: 'Utilidad Operativa', value: Math.max(0, income.utilidadOperativa), color: POSITIVE },
  ].filter(d => d.value > 0)
  const adminAlta = income.adminPct > HEALTHY_ADMIN_PCT
  const descalce = ppc != null && ppp != null && ppc > ppp
  const barMax = Math.max(ppc || 0, ppp || 0, 1) * 1.15

  return (
    <div style={{ maxWidth: '1280px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <p style={{ margin: '0 0 4px', fontSize: '12px', fontWeight: '600', color: '#aeaeb2', letterSpacing: '0.08em', textTransform: 'uppercase' }}>{today}</p>
        <h1 style={{ margin: 0, fontSize: '30px', fontWeight: '800', color: '#1d1d1f', letterSpacing: '-0.7px' }}>Análisis Financiero</h1>
      </div>

      {/* El Asesor — insights por reglas */}
      <Card style={{ marginBottom: '18px', padding: '22px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <div style={{ width: '30px', height: '30px', borderRadius: '9px', background: BRAND_DARK, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.25)' }}>
            <Target size={16} color="#fff" strokeWidth={2.5} />
          </div>
          <CardTitle style={{ margin: 0 }}>El Asesor · lectura de tu negocio</CardTitle>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '10px' }}>
          {insights.map((ins, i) => (
            <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', padding: '12px 14px', background: toneBg[ins.tone], border: `1px solid ${toneBorder[ins.tone]}`, borderRadius: '14px' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: toneDot[ins.tone], marginTop: '4px', flexShrink: 0, boxShadow: `0 0 0 3px ${toneBg[ins.tone]}` }} />
              <div>
                <div style={{ fontSize: '12.5px', fontWeight: '700', color: toneColor[ins.tone], marginBottom: '2px' }}>{ins.title}</div>
                <div style={{ fontSize: '12px', color: '#6e6e73', lineHeight: 1.45 }}>{ins.text}</div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Fila 1 — Control Diario: Liquidez y Oxígeno */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: '14px', marginBottom: '18px' }}>
        <div style={{
          padding: '24px 28px', borderRadius: '22px', position: 'relative', overflow: 'hidden',
          background: liquidity.workingCapital >= 0 ? POSITIVE : NEGATIVE,
          boxShadow: liquidity.workingCapital >= 0 ? '0 8px 28px rgba(109,173,147,0.35)' : '0 8px 28px rgba(240,196,221,0.5)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
            <Wind size={16} color="#16281f" />
            <span style={{ fontSize: '12px', fontWeight: '700', color: 'rgba(22,40,31,0.75)', letterSpacing: '0.03em' }}>OXÍGENO PARA OPERAR · Capital de Trabajo Neto</span>
          </div>
          <div style={{ fontSize: '40px', fontWeight: '900', color: '#16281f', letterSpacing: '-1.2px', lineHeight: 1 }}>
            {formatCurrency(liquidity.workingCapital, 'PEN')}
          </div>
          <div style={{ marginTop: '10px', fontSize: '12px', fontWeight: '600', color: 'rgba(22,40,31,0.75)' }}>
            Activo corriente {formatCurrency(liquidity.currentAssets, 'PEN')} − Pasivo corriente {formatCurrency(liquidity.currentLiabilities, 'PEN')}
          </div>
        </div>

        <Card style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <Scale size={15} color={BRAND_DARK} />
            <span style={{ fontSize: '12px', fontWeight: '700', color: '#aeaeb2', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Respaldo de Corto Plazo</span>
          </div>
          <div style={{ fontSize: '34px', fontWeight: '900', color: liquidity.currentRatio == null || liquidity.currentRatio >= 1 ? TEXT_POSITIVE : TEXT_NEGATIVE, letterSpacing: '-0.8px' }}>
            {liquidity.currentRatio == null ? '—' : `${liquidity.currentRatio.toFixed(2)}x`}
          </div>
          <div style={{ marginTop: '6px', fontSize: '12px', color: '#6e6e73', fontWeight: '500', lineHeight: 1.4 }}>
            {liquidity.currentRatio == null
              ? 'Sin deuda de corto plazo registrada.'
              : `Tienes ${formatCurrency(liquidity.currentRatio, 'PEN')} para cubrir cada sol de deuda corporativa.`}
          </div>
        </Card>
      </div>

      {/* Fila 2 — Análisis Vertical de Gastos */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '18px' }}>
        <Card>
          <CardHeader><CardTitle><PieIcon size={15} style={{ verticalAlign: '-2px', marginRight: '6px', color: BRAND_DARK }} />Análisis Vertical · Ventas = 100%</CardTitle></CardHeader>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={vertical} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={58} outerRadius={90} paddingAngle={2} stroke="none">
                {vertical.map((d) => <Cell key={d.name} fill={d.color} />)}
              </Pie>
              <Tooltip content={<ChartTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        <Card style={{ display: 'flex', flexDirection: 'column' }}>
          <CardHeader><CardTitle>Composición sobre ventas</CardTitle></CardHeader>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1, justifyContent: 'center' }}>
            <VerticalRow label="Ventas totales" value={formatCurrency(income.ventas, 'PEN')} pct="100%" color={BRAND_DARK} />
            <VerticalRow label="Costo de ventas" value={formatCurrency(income.costoVentas, 'PEN')} pct={`${(income.costoPct * 100).toFixed(0)}%`} color={TEXT_WARNING} />
            <VerticalRow label="Gastos administrativos" value={formatCurrency(income.gastosAdmin, 'PEN')} pct={`${(income.adminPct * 100).toFixed(0)}%`} color={TEXT_NEGATIVE} />
            <VerticalRow label="Utilidad operativa" value={formatCurrency(income.utilidadOperativa, 'PEN')} pct={`${(income.utilidadPct * 100).toFixed(0)}%`} color={TEXT_POSITIVE} bold />
          </div>
          {adminAlta && (
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '12px', padding: '10px 12px', background: TINT.warning.bg, border: `1px solid ${TINT.warning.border}`, borderRadius: '12px' }}>
              <AlertTriangle size={14} color={TEXT_WARNING} />
              <span style={{ fontSize: '11.5px', color: TEXT_WARNING, fontWeight: '600' }}>Gastos administrativos en {(income.adminPct * 100).toFixed(0)}% — superan el {HEALTHY_ADMIN_PCT * 100}% sano.</span>
            </div>
          )}
        </Card>
      </div>

      {/* Fila 3 — Descalce Comercial */}
      <Card style={{ marginBottom: '18px' }}>
        <CardHeader><CardTitle><ArrowLeftRight size={15} style={{ verticalAlign: '-2px', marginRight: '6px', color: BRAND_DARK }} />Descalce Comercial · Cobras vs Pagas</CardTitle></CardHeader>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '6px 0' }}>
          <DescalceBar label="Días promedio en COBRAR a clientes (PPC)" value={ppc} max={barMax} color={WARNING} />
          <DescalceBar label="Días promedio para PAGAR a proveedores (PPP)" value={ppp} max={barMax} color={INFO} />
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '14px', padding: '11px 14px', borderRadius: '12px',
          background: descalce ? TINT.negative.bg : TINT.positive.bg,
          border: `1px solid ${descalce ? TINT.negative.border : TINT.positive.border}` }}>
          <AlertTriangle size={14} color={descalce ? TEXT_NEGATIVE : TEXT_POSITIVE} />
          <span style={{ fontSize: '12px', fontWeight: '600', color: descalce ? TEXT_NEGATIVE : TEXT_POSITIVE }}>
            {descalce
              ? `Cobras en ${Math.round(ppc)} días pero pagas en ${Math.round(ppp)}. Estás financiando a tus clientes con tu propio bolsillo.`
              : 'Tu ciclo de cobros y pagos está equilibrado.'}
          </span>
        </div>
      </Card>

      {/* Fila 4 — Motores de Retorno */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '18px' }}>
        <ReturnCard
          icon={<TrendingUp size={18} color={TEXT_POSITIVE} />}
          label="Margen Neto"
          value={income.margenNeto == null ? '—' : `${(income.margenNeto * 100).toFixed(1)}%`}
          sub={income.margenNeto == null ? 'Sin ventas en el periodo' : `De cada sol vendido, ${formatCurrency(income.margenNeto, 'PEN')} es ganancia limpia.`}
          positive={income.margenNeto != null && income.margenNeto > 0}
        />
        <ReturnCard
          icon={<Target size={18} color={BRAND_DARK} />}
          label="ROA · Rentabilidad sobre Activos"
          value={roa == null ? '—' : `${(roa * 100).toFixed(1)}%`}
          sub="Qué tan eficientes son tus activos (caja, equipos, inventarios) para generar utilidad."
          positive={roa != null && roa > 0}
        />
      </div>

      {/* Flujo de caja histórico */}
      <Card>
        <CardHeader><CardTitle>Flujo de caja — 6 meses</CardTitle></CardHeader>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={mockCashFlow} margin={{ top: 4, right: 4, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="gi" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={POSITIVE} stopOpacity={0.35} /><stop offset="95%" stopColor={POSITIVE} stopOpacity={0} /></linearGradient>
              <linearGradient id="ge" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={NEGATIVE} stopOpacity={0.4} /><stop offset="95%" stopColor={NEGATIVE} stopOpacity={0} /></linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
            <XAxis dataKey="month" tick={{ fill: '#aeaeb2', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#aeaeb2', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `S/${v / 1000}k`} />
            <Tooltip content={<ChartTooltip />} />
            <Area type="monotone" dataKey="income" name="Ingresos" stroke={TEXT_POSITIVE} strokeWidth={2.5} fill="url(#gi)" dot={false} />
            <Area type="monotone" dataKey="expense" name="Gastos" stroke={TEXT_NEGATIVE} strokeWidth={2.5} fill="url(#ge)" dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </Card>
    </div>
  )
}

function VerticalRow({ label, value, pct, color, bold }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
      <div style={{ width: '10px', height: '10px', borderRadius: '3px', background: color, flexShrink: 0 }} />
      <span style={{ fontSize: '13px', color: '#1d1d1f', fontWeight: bold ? '700' : '500', flex: 1 }}>{label}</span>
      <span style={{ fontSize: '13px', color: '#6e6e73', fontWeight: '600' }}>{value}</span>
      <span style={{ fontSize: '13px', color, fontWeight: '800', minWidth: '46px', textAlign: 'right' }}>{pct}</span>
    </div>
  )
}

function DescalceBar({ label, value, max, color }) {
  const pct = value == null ? 0 : Math.min(100, (value / max) * 100)
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
        <span style={{ fontSize: '12px', color: '#6e6e73', fontWeight: '600' }}>{label}</span>
        <span style={{ fontSize: '13px', color: '#1d1d1f', fontWeight: '800' }}>{value == null ? '—' : `${Math.round(value)} días`}</span>
      </div>
      <div style={{ height: '14px', background: '#f0f0f3', borderRadius: '8px', overflow: 'hidden' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: '8px', transition: 'width 0.3s' }} />
      </div>
    </div>
  )
}

function ReturnCard({ icon, label, value, sub, positive }) {
  return (
    <Card>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
        <span style={{ fontSize: '12px', fontWeight: '600', color: '#aeaeb2' }}>{label}</span>
        <div style={{ width: '34px', height: '34px', borderRadius: '11px', background: 'rgba(0,0,0,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{icon}</div>
      </div>
      <div style={{ fontSize: '30px', fontWeight: '900', color: positive ? TEXT_POSITIVE : TEXT_NEGATIVE, letterSpacing: '-0.8px', marginBottom: '8px' }}>{value}</div>
      <div style={{ fontSize: '12px', color: '#6e6e73', fontWeight: '500', lineHeight: 1.45 }}>{sub}</div>
    </Card>
  )
}
