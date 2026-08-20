import { ArrowUp, ArrowDown } from 'lucide-react'

// Tarjeta-resumen estándar de la app: cabecera-pill de color + valor grande.
// El footer (subtítulo + badge de variación) es opcional — se omite por
// completo si no hay trendSubtitle/trendPct/fallbackLabel, para poder usar
// esta misma tarjeta en métricas sin tendencia (ej. "Total productos: 6").
// trendPct: null si no hay periodo anterior con datos para comparar — en ese
// caso se muestra fallbackLabel (ej. "Q3 en proceso") en vez del badge de %.
export function TrendStatCard({ label, value, icon, trendPct, trendSubtitle, fallbackLabel, color = '#6DAD93', textColor = '#16281f' }) {
  const hasTrend = trendPct != null
  const positive = hasTrend && trendPct >= 0
  const hasFooter = trendSubtitle || hasTrend || fallbackLabel

  return (
    <div style={{
      flex: 1, minWidth: '220px',
      background: '#fff', border: '1px solid rgba(0,0,0,0.06)',
      borderRadius: '26px', padding: '10px',
      boxShadow: '0 1px 4px rgba(0,0,0,0.06), 0 0 1px rgba(0,0,0,0.04)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: color, borderRadius: '18px', padding: '13px 18px' }}>
        {icon && <span style={{ display: 'flex', color: textColor, flexShrink: 0 }}>{icon}</span>}
        <span style={{ fontSize: '14px', fontWeight: '700', color: textColor }}>{label}</span>
      </div>
      <div style={{ padding: hasFooter ? '18px 10px 8px' : '18px 10px 14px' }}>
        <div style={{ fontSize: '30px', fontWeight: '800', color: '#1d1d1f', letterSpacing: '-0.6px', marginBottom: hasFooter ? '10px' : 0 }}>{value}</div>
        {hasFooter && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <span style={{ fontSize: '12px', color: '#8a8a8e', fontWeight: '500' }}>{trendSubtitle}</span>
            {hasTrend ? (
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: '3px',
                padding: '4px 10px', borderRadius: '999px',
                background: color, color: textColor,
                fontSize: '11px', fontWeight: '700', whiteSpace: 'nowrap',
              }}>
                {positive ? <ArrowUp size={11} /> : <ArrowDown size={11} />}
                {Math.abs(trendPct).toFixed(0)}%
              </span>
            ) : fallbackLabel && (
              <span style={{
                display: 'inline-flex', alignItems: 'center',
                padding: '4px 10px', borderRadius: '999px',
                background: 'rgba(0,0,0,0.05)', color: '#8a8a8e',
                fontSize: '11px', fontWeight: '700', whiteSpace: 'nowrap',
              }}>
                {fallbackLabel}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
