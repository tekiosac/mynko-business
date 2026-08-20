import Sidebar from './Sidebar'
import AnimatedOutlet from './AnimatedOutlet'

export default function Layout() {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f2f2f7', position: 'relative' }}>
      <div className="mesh-bg" />
      <Sidebar />
      <main className="page-content" style={{
        flex: 1,
        marginLeft: '240px',
        padding: '36px 40px',
        minHeight: '100vh',
        overflowY: 'auto',
        position: 'relative',
        zIndex: 1,
      }}>
        <AnimatedOutlet />
      </main>
    </div>
  )
}
