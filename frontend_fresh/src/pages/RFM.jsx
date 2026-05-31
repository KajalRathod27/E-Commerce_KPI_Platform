import { useQuery } from '@tanstack/react-query'
import {
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell
} from 'recharts'
import { fetchRFMSummary, fetchRFM } from '../api/index.js'

const SEG_COLORS = {
  Champion:    '#6c63ff',
  Loyal:       '#00d2a0',
  'At Risk':   '#ff5c7c',
  New:         '#4fa3f7',
  Hibernating: '#ffb547',
}

const SEG_DESC = {
  Champion:    'Buy often, recently, spend most',
  Loyal:       'Regular buyers, high value',
  'At Risk':   'Used to buy, now inactive',
  New:         'First purchase recently',
  Hibernating: "Haven't bought in a long time",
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
  segGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
    gap: 16,
    marginBottom: 24,
  },
  segCard: {
    background: 'var(--bg2)',
    border: '1px solid var(--border)',
    borderRadius: 12,
    padding: 16,
  },
  segBadge: {
    padding: '3px 10px',
    borderRadius: 20,
    fontSize: 11,
    fontWeight: 600,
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
    whiteSpace: 'nowrap',
  },
  td: {
    padding: '10px 12px',
    borderBottom: '1px solid var(--border)',
    color: 'var(--text)',
  },
  tableWrap: {
    overflowX: 'auto',
  },
}

export default function RFM() {
  const { data: summary, isLoading: sL  } = useQuery({ queryKey: ['rfm-summary'], queryFn: fetchRFMSummary })
  const { data: scatter, isLoading: scL } = useQuery({ queryKey: ['rfm'],         queryFn: fetchRFM })

  return (
    <div>
      <div className="page-title">RFM Segmentation</div>
      <div className="page-sub">Customer segments based on Recency, Frequency &amp; Monetary value</div>

      {/* Segment cards */}
      {sL ? (
        <div style={{ ...S.card, ...S.loading }}>Loading…</div>
      ) : (
        <div style={S.segGrid}>
          {(summary || []).map(s => (
            <div
              key={s.segment}
              style={{ ...S.segCard, borderLeft: `3px solid ${SEG_COLORS[s.segment] || '#6c63ff'}` }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: 13, fontWeight: 600 }}>{s.segment}</span>
                <span style={{
                  ...S.segBadge,
                  background: (SEG_COLORS[s.segment] || '#6c63ff') + '22',
                  color: SEG_COLORS[s.segment] || '#6c63ff',
                }}>
                  {s.customers}
                </span>
              </div>
              <div style={{ fontSize: 11, color: 'var(--text2)', marginBottom: 8 }}>{SEG_DESC[s.segment]}</div>
              <div style={{ display: 'flex', gap: 12, fontSize: 12, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ color: 'var(--text2)', fontSize: 10 }}>AVG SPEND</div>
                  <div style={{ fontWeight: 600 }}>₹{Number(s.avg_monetary || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</div>
                </div>
                <div>
                  <div style={{ color: 'var(--text2)', fontSize: 10 }}>AVG FREQ</div>
                  <div style={{ fontWeight: 600 }}>{s.avg_frequency}x</div>
                </div>
                <div>
                  <div style={{ color: 'var(--text2)', fontSize: 10 }}>RECENCY</div>
                  <div style={{ fontWeight: 600 }}>{s.avg_recency}d</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Scatter plot */}
      <div style={S.card}>
        <div style={S.chartTitle}>Recency vs Monetary (sample of 500 customers)</div>
        {scL ? (
          <div style={S.loading}>Loading…</div>
        ) : (
          <ResponsiveContainer width="100%" height={320}>
            <ScatterChart margin={{ top: 10, right: 30, bottom: 20, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis
                dataKey="recency"
                name="Recency (days)"
                tick={{ fill: 'var(--text2)', fontSize: 11 }}
                label={{ value: 'Recency (days)', fill: 'var(--text2)', fontSize: 11, position: 'insideBottom', offset: -10 }}
              />
              <YAxis
                dataKey="monetary"
                name="Monetary (₹)"
                tick={{ fill: 'var(--text2)', fontSize: 11 }}
                tickFormatter={v => '₹' + (v / 1000).toFixed(0) + 'K'}
              />
              <Tooltip
                contentStyle={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
                cursor={{ strokeDasharray: '3 3' }}
                formatter={(value, name) => [
                  name === 'Monetary (₹)' ? '₹' + Number(value).toLocaleString('en-IN') : value,
                  name
                ]}
              />
              <Scatter data={scatter || []} opacity={0.7}>
                {(scatter || []).map((entry, i) => (
                  <Cell key={i} fill={SEG_COLORS[entry.segment] || '#6c63ff'} />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        )}
        {/* Legend */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 12 }}>
          {Object.entries(SEG_COLORS).map(([seg, color]) => (
            <div key={seg} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text2)' }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: color }} />
              {seg}
            </div>
          ))}
        </div>
      </div>

      {/* Summary table */}
      <div style={S.card}>
        <div style={S.chartTitle}>Segment Summary Table</div>
        <div style={S.tableWrap}>
          <table style={S.table}>
            <thead>
              <tr>
                <th style={S.th}>Segment</th>
                <th style={S.th}>Customers</th>
                <th style={S.th}>Avg Recency</th>
                <th style={S.th}>Avg Frequency</th>
                <th style={S.th}>Avg Monetary</th>
              </tr>
            </thead>
            <tbody>
              {(summary || []).map(s => (
                <tr key={s.segment}>
                  <td style={S.td}>
                    <span style={{
                      ...S.segBadge,
                      background: (SEG_COLORS[s.segment] || '#6c63ff') + '22',
                      color: SEG_COLORS[s.segment] || '#6c63ff',
                    }}>
                      {s.segment}
                    </span>
                  </td>
                  <td style={S.td}>{s.customers}</td>
                  <td style={S.td}>{s.avg_recency} days</td>
                  <td style={S.td}>{s.avg_frequency}x</td>
                  <td style={S.td}>₹{Number(s.avg_monetary || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}