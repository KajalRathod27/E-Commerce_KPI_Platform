import { useQuery } from '@tanstack/react-query'
import { fetchFunnel } from '../api/index.js'

const STAGE_COLORS = {
  visit:        '#6c63ff',
  product_view: '#4fa3f7',
  add_to_cart:  '#00d2a0',
  checkout:     '#ffb547',
  purchase:     '#ff5c7c',
}

const STAGE_LABELS = {
  visit:        'Website Visit',
  product_view: 'Product View',
  add_to_cart:  'Add to Cart',
  checkout:     'Checkout',
  purchase:     'Purchase',
}

const S = {
  card: {
    background: 'var(--bg2)',
    border: '1px solid var(--border)',
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
  },
  chartTitle: {
    fontSize: 15,
    fontWeight: 600,
    marginBottom: 16,
    color: 'var(--text)',
  },
  loading: {
    height: 200,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--text2)',
    fontSize: 14,
  },
  funnelRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
    flexWrap: 'wrap',
  },
  funnelLabel: {
    width: 120,
    minWidth: 100,
    fontSize: 13,
    color: 'var(--text2)',
    flexShrink: 0,
  },
  funnelBar: {
    flex: 1,
    minWidth: 80,
    height: 32,
    background: 'var(--bg3)',
    borderRadius: 6,
    overflow: 'hidden',
  },
  funnelFill: {
    height: '100%',
    borderRadius: 6,
    display: 'flex',
    alignItems: 'center',
    paddingLeft: 10,
    fontSize: 12,
    fontWeight: 600,
    transition: 'width .6s ease',
  },
  funnelCount: {
    width: 70,
    textAlign: 'right',
    fontSize: 13,
    fontWeight: 600,
    color: 'var(--text)',
  },
  funnelDrop: {
    width: 56,
    textAlign: 'right',
    fontSize: 12,
    color: 'var(--red)',
  },
  kpiGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: 16,
    marginBottom: 24,
  },
  kpiInner: {
    background: 'var(--bg2)',
    border: '1px solid var(--border)',
    borderRadius: 12,
    padding: 20,
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: 13,
  },
  th: {
    textAlign: 'left',
    padding: '10px 12px',
    color: 'var(--text2)',
    fontWeight: 500,
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: '.05em',
    borderBottom: '1px solid var(--border)',
  },
  td: {
    padding: '10px 12px',
    borderBottom: '1px solid var(--border)',
    color: 'var(--text)',
  },
  badge: {
    display: 'inline-block',
    padding: '2px 8px',
    borderRadius: 6,
    fontSize: 11,
    fontWeight: 500,
  },
  tableWrap: {
    overflowX: 'auto',
  },
}

export default function Funnel() {
  const { data, isLoading } = useQuery({ queryKey: ['funnel'], queryFn: fetchFunnel })
  const top = data?.[0]?.sessions || 1

  return (
    <div>
      <div className="page-title">Purchase Funnel</div>
      <div className="page-sub">Conversion rates at each stage of the buyer journey</div>

      {isLoading ? (
        <div style={{ ...S.card, ...S.loading }}>Loading…</div>
      ) : (
        <>
          {/* Visual funnel bars */}
          <div style={S.card}>
            <div style={S.chartTitle}>Funnel Drop-off Analysis</div>
            <div style={{ marginBottom: 8, display: 'flex', gap: 12, fontSize: 12, color: 'var(--text2)' }}>
              <span>Stage</span>
              <span style={{ marginLeft: 'auto', marginRight: 56 }}>Sessions</span>
              <span style={{ width: 56, textAlign: 'right' }}>Drop</span>
            </div>
            {(data || []).map((row, i) => {
              const prev    = data[i - 1]?.sessions || row.sessions
              const dropPct = i === 0 ? null : (((prev - row.sessions) / prev) * 100).toFixed(1)
              const pct     = ((row.sessions / top) * 100).toFixed(1)
              return (
                <div key={row.stage} style={S.funnelRow}>
                  <span style={S.funnelLabel}>{STAGE_LABELS[row.stage]}</span>
                  <div style={S.funnelBar}>
                    <div style={{ ...S.funnelFill, width: `${pct}%`, background: STAGE_COLORS[row.stage] }}>
                      <span style={{ color: '#fff', fontSize: 11 }}>{pct}%</span>
                    </div>
                  </div>
                  <span style={S.funnelCount}>{Number(row.sessions).toLocaleString()}</span>
                  <span style={S.funnelDrop}>{dropPct !== null ? `-${dropPct}%` : '—'}</span>
                </div>
              )
            })}
          </div>

          {/* Summary KPI cards */}
          {data && data.length >= 5 && (() => {
            const visits    = data[0].sessions
            const purchase  = data[4].sessions
            const cart      = data[2].sessions
            const cvr       = ((purchase / visits) * 100).toFixed(2)
            const cartRate  = ((cart / visits) * 100).toFixed(1)
            const closeRate = ((purchase / cart) * 100).toFixed(1)
            return (
              <div style={S.kpiGrid}>
                <div style={S.kpiInner}>
                  <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 6 }}>OVERALL CONVERSION</div>
                  <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--accent2)' }}>{cvr}%</div>
                  <div style={{ fontSize: 12, color: 'var(--text2)' }}>Visit → Purchase</div>
                </div>
                <div style={S.kpiInner}>
                  <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 6 }}>ADD-TO-CART RATE</div>
                  <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--blue)' }}>{cartRate}%</div>
                  <div style={{ fontSize: 12, color: 'var(--text2)' }}>Visit → Cart</div>
                </div>
                <div style={S.kpiInner}>
                  <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 6 }}>CART CLOSE RATE</div>
                  <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--amber)' }}>{closeRate}%</div>
                  <div style={{ fontSize: 12, color: 'var(--text2)' }}>Cart → Purchase</div>
                </div>
              </div>
            )
          })()}

          {/* Table */}
          <div style={S.card}>
            <div style={S.chartTitle}>Stage-by-Stage Breakdown</div>
            <div style={S.tableWrap}>
              <table style={S.table}>
                <thead>
                  <tr>
                    <th style={S.th}>Stage</th>
                    <th style={S.th}>Sessions</th>
                    <th style={S.th}>Conv. from Prev</th>
                    <th style={S.th}>Conv. from Top</th>
                    <th style={S.th}>Drop-offs</th>
                  </tr>
                </thead>
                <tbody>
                  {(data || []).map((row, i) => {
                    const prev      = data[i - 1]?.sessions || row.sessions
                    const fromPrev  = i === 0 ? 100 : ((row.sessions / prev) * 100).toFixed(1)
                    const fromTop   = ((row.sessions / top) * 100).toFixed(1)
                    const dropped   = i === 0 ? 0 : prev - row.sessions
                    return (
                      <tr key={row.stage}>
                        <td style={S.td}>
                          <span style={{
                            ...S.badge,
                            background: (STAGE_COLORS[row.stage] || '#6c63ff') + '22',
                            color: STAGE_COLORS[row.stage] || '#6c63ff',
                          }}>
                            {STAGE_LABELS[row.stage]}
                          </span>
                        </td>
                        <td style={S.td}>{Number(row.sessions).toLocaleString()}</td>
                        <td style={{ ...S.td, color: 'var(--accent2)' }}>{fromPrev}%</td>
                        <td style={{ ...S.td, color: 'var(--text2)' }}>{fromTop}%</td>
                        <td style={{ ...S.td, color: dropped > 0 ? 'var(--red)' : 'var(--text2)' }}>
                          {dropped > 0 ? `-${Number(dropped).toLocaleString()}` : '—'}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}