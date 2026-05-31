import { useState } from 'react'
import { Routes, Route, NavLink } from 'react-router-dom'
import Overview from './pages/Overview.jsx'
import Funnel   from './pages/Funnel.jsx'
import RFM      from './pages/RFM.jsx'
import Cohort   from './pages/Cohort.jsx'
import Products from './pages/Products.jsx'

const NAV = [
  { to: '/',         label: 'Overview'  },
  { to: '/funnel',   label: 'Funnel'    },
  { to: '/rfm',      label: 'RFM'       },
  { to: '/cohort',   label: 'Cohort'    },
  { to: '/products', label: 'Products'  },
]

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const sidebar = {
    position: 'fixed',
    top: 0,
    left: 0,
    height: '100vh',
    width: 220,
    background: 'var(--bg2)',
    borderRight: '1px solid var(--border)',
    display: 'flex',
    flexDirection: 'column',
    padding: '24px 16px',
    zIndex: 200,
    transition: 'transform 0.25s ease',
    // on mobile, hidden by default; shown when open
    transform: sidebarOpen ? 'translateX(0)' : undefined,
  }

  return (
    <>
      {/* Mobile top bar */}
      <div style={{
        display: 'none',
        position: 'fixed',
        top: 0, left: 0, right: 0,
        height: 52,
        background: 'var(--bg2)',
        borderBottom: '1px solid var(--border)',
        zIndex: 300,
        alignItems: 'center',
        padding: '0 16px',
        gap: 12,
        // shown via media query in index.css
      }} className="mobile-topbar">
        <button
          onClick={() => setSidebarOpen(o => !o)}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--text)',
            fontSize: 20,
            lineHeight: 1,
            padding: 4,
          }}
        >
          ☰
        </button>
        <span style={{ fontWeight: 700, fontSize: 15 }}>EcomAnalytics</span>
      </div>

      {/* Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: 'fixed', inset: 0,
            background: 'rgba(0,0,0,0.35)',
            zIndex: 199,
          }}
        />
      )}

      {/* Sidebar */}
      <aside style={sidebar} className={`sidebar${sidebarOpen ? ' sidebar-open' : ''}`}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 16, fontWeight: 700, color: 'var(--text)', marginBottom: 32 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: 'var(--accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16, fontWeight: 700, color: '#fff',
          }}>E</div>
          <span>EcomAnalytics</span>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
          {NAV.map(n => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === '/'}
              onClick={() => setSidebarOpen(false)}
              style={({ isActive }) => ({
                display: 'block',
                padding: '10px 14px',
                borderRadius: 8,
                fontSize: 14,
                color: isActive ? 'var(--text)' : 'var(--text2)',
                textDecoration: 'none',
                fontWeight: isActive ? 600 : 400,
                background: isActive ? 'var(--bg3)' : 'transparent',
                borderLeft: isActive ? '3px solid var(--accent)' : '3px solid transparent',
                transition: 'all 0.15s',
              })}
            >
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 2, fontSize: 12, color: 'var(--text2)', paddingTop: 16, borderTop: '1px solid var(--border)' }}>
          <span>Data Analyst Portfolio</span>
          <span style={{ color: 'var(--text2)', fontSize: 11 }}>Kajal Rathod</span>
        </div>
      </aside>

      {/* Main content */}
      <main className="app-main">
        <Routes>
          <Route path="/"         element={<Overview />} />
          <Route path="/funnel"   element={<Funnel />}   />
          <Route path="/rfm"      element={<RFM />}      />
          <Route path="/cohort"   element={<Cohort />}   />
          <Route path="/products" element={<Products />} />
        </Routes>
      </main>
    </>
  )
}