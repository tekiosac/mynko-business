// Paleta central de la app — 4 colores pastel con significado reasignado.
// Reemplaza la paleta anterior estilo Apple (índigo/verde/rojo/naranja/azul
// de sistema). El texto sobre fondo sólido pastel siempre usa TEXT_ON_PASTEL
// (oscuro neutro) para máxima legibilidad, independiente del tono.
export const POSITIVE = '#6DAD93' // bueno / pagado / saludable / ingresos
export const NEGATIVE = '#F0C4DD' // malo / vencido / crítico / gastos
export const WARNING  = '#F2EE68' // alerta / pendiente / advertencia
export const INFO     = '#A9C3E6' // informativo / neutral / flujo

// Acento de marca (antes índigo): botones primarios, logo, nav activo.
export const BRAND_DARK = '#1d1d1f'

// Texto legible sobre cada fondo pastel sólido (pill headers, botones tonales).
export const TEXT_ON_PASTEL = '#16281f'

// Texto legible de cada color sobre fondo blanco (para valores, íconos, badges).
export const TEXT_POSITIVE = '#3d7a5c'
export const TEXT_NEGATIVE = '#a13d73'
export const TEXT_WARNING  = '#8a7d00'
export const TEXT_INFO     = '#3f6699'

// Fondos tenues + bordes para tarjetas/badges tipo "tinte suave sobre blanco".
// Los pasteles son claros de por sí, así que usan más alpha que los colores
// de sistema anteriores para seguir siendo visibles.
export const TINT = {
  positive: { bg: 'rgba(109,173,147,0.14)', border: 'rgba(109,173,147,0.35)', text: TEXT_POSITIVE },
  negative: { bg: 'rgba(240,196,221,0.35)', border: 'rgba(240,196,221,0.7)',  text: TEXT_NEGATIVE },
  warning:  { bg: 'rgba(242,238,104,0.35)', border: 'rgba(242,238,104,0.7)', text: TEXT_WARNING },
  info:     { bg: 'rgba(169,195,230,0.28)', border: 'rgba(169,195,230,0.6)', text: TEXT_INFO },
  muted:    { bg: 'rgba(0,0,0,0.05)', border: 'rgba(0,0,0,0.08)', text: '#6e6e73' },
}
