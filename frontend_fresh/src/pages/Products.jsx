import { useQuery } from '@tanstack/react-query'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell
} from 'recharts'
import { fetchTopProducts, fetchRevenueByWeekday, fetchCityDistribution } from '../api/index.js'

const COLORS = ['#6c63ff', '#00d2a0', '#4fa3f7', '#ffb547', '#ff5c7c',
                '#a78bfa', '#34d399', '#60a5fa', '#fbbf24', '#f87171']

const CAT_COLORS = {
  'Electronics':   '#6c63ff',
  'Fashion':       '#00d2a0',
  'Home & Living': '#4fa3f7',
  'Beauty':        '#ffb547',
  'Sports':        '#ff5c7c',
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
  twoCol: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: 24,
  },
  tableWrap: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: 13,
    minWidth: 480,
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
    whiteSpace: 'nowrap',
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
}

export default function Products() {
  const { data: products, isLoading: pL } = useQuery({ queryKey: ['top-products'], queryFn: () => fetchTopProducts(15) })
  const { data: weekday,  isLoading: wL } = useQuery({ queryKey: ['weekday'],      queryFn: fetchRevenueByWeekday })
  const { data: cities,   isLoading: cL } = useQuery({ queryKey: ['cities'],       queryFn: fetchCityDistribution })

  return (
    <div>
      <div className="page-title">Products &amp; Geography</div>
      <div className="page-sub">Top performing products, revenue by weekday, and city distribution</div>

      {/* Top Products Table */}
      <div style={S.card}>
        <div style={S.chartTitle}>Top 15 Products by Revenue</div>
        {pL ? (
          <div style={S.loading}>Loading…</div>
        ) : (
          <div style={S.tableWrap}>
            <table style={S.table}>
              <thead>
                <tr>
                  <th style={S.th}>#</th>
                  <th style={S.th}>Product</th>
                  <th style={S.th}>Category</th>
                  <th style={S.th}>Orders</th>
                  <th style={S.th}>Revenue</th>
                  <th style={S.th}>Avg Price</th>
                </tr>
              </thead>
              <tbody>
                {(products || []).map((p, i) => (
                  <tr key={i}>
                    <td style={{ ...S.td, color: 'var(--text2)', width: 32 }}>{i + 1}</td>
                    <td style={{ ...S.td, fontWeight: 500 }}>{p.product}</td>
                    <td style={S.td}>
                      <span style={{
                        ...S.badge,
                        background: (CAT_COLORS[p.category] || '#6c63ff') + '22',
                        color: CAT_COLORS[p.category] || '#6c63ff',
                      }}>
                        {p.category}
                      </span>
                    </td>
                    <td style={S.td}>{Number(p.orders).toLocaleString()}</td>
                    <td style={{ ...S.td, color: 'var(--accent2)', fontWeight: 600 }}>
                      ₹{Number(p.revenue).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                    </td>
                    <td style={{ ...S.td, color: 'var(--text2)' }}>
                      ₹{Number(p.avg_price).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div style={S.twoCol}>
        {/* Revenue by Weekday */}
        <div style={S.card}>
          <div style={S.chartTitle}>Avg Revenue by Day of Week</div>
          {wL ? (
            <div style={S.loading}>Loading…</div>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={weekday} margin={{ top: 5, right: 10, bottom: 5, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="weekday" tick={{ fill: 'var(--text2)', fontSize: 12 }} />
                <YAxis tick={{ fill: 'var(--text2)', fontSize: 11 }} tickFormatter={v => '₹' + (v / 1000).toFixed(0) + 'K'} />
                <Tooltip
                  contentStyle={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 8 }}
                  formatter={v => ['₹' + Number(v).toLocaleString('en-IN', { maximumFractionDigits: 0 }), 'Avg Revenue']}
                />
                <Bar dataKey="avg_revenue" radius={[4, 4, 0, 0]}>
                  {(weekday || []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Top Cities */}
        <div style={S.card}>
          <div style={S.chartTitle}>Top Cities by Revenue</div>
          {cL ? (
            <div style={S.loading}>Loading…</div>
          ) : (
            <div style={{ maxHeight: 240, overflowY: 'auto' }}>
              {(cities || []).map((c, i) => {
                const maxRev = cities[0]?.revenue || 1
                const pct    = ((c.revenue / maxRev) * 100).toFixed(0)
                return (
                  <div key={c.city} style={{ marginBottom: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 3 }}>
                      <span style={{ color: 'var(--text)' }}>{c.city}</span>
                      <span style={{ color: 'var(--text2)' }}>
                        ₹{Number(c.revenue).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                      </span>
                    </div>
                    <div style={{ height: 6, background: 'var(--bg3)', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{
                        height: '100%',
                        width: `${pct}%`,
                        background: COLORS[i % COLORS.length],
                        borderRadius: 3,
                      }} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}