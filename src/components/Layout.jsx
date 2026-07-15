import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'

export default function Layout() {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f2f2f7', position: 'relative' }}>
      <div className="mesh-bg" />
      <Sidebar />
      <main style={{
        flex: 1,
        marginLeft: '240px',
        padding: '36px 40px',
        minHeight: '100vh',
        overflowY: 'auto',
        position: 'relative',
        zIndex: 1,
      }}>
        <Outlet />
      </main>
    </div>
  )
}
