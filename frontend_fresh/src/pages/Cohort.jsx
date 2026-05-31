import { useQuery } from '@tanstack/react-query'
import { fetchCohort } from '../api/index.js'

function getColor(pct) {
  if (pct === null) return 'var(--bg3)'
  if (pct >= 80) return '#6c63ff'
  if (pct >= 60) return '#5a51e0'
  if (pct >= 40) return '#4a40c0'
  if (pct >= 25) return '#3a30a0'
  if (pct >= 10) return '#2a2280'
  return '#1a1560'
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
  tableWrap: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: 13,
    minWidth: 560,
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
    padding: '10px 4px',
    borderBottom: '1px solid var(--border)',
    color: 'var(--text)',
  },
  cohortCell: {
    padding: '6px 8px',
    borderRadius: 4,
    fontSize: 11,
    textAlign: 'center',
    fontWeight: 500,
    minWidth: 48,
  },
}

export default function Cohort() {
  const { data, isLoading } = useQuery({ queryKey: ['cohort'], queryFn: fetchCohort })

  const matrix  = {}
  const cohorts = []
  ;(data || []).forEach(row => {
    if (!matrix[row.cohort_month]) {
      matrix[row.cohort_month] = {}
      cohorts.push(row.cohort_month)
    }
    matrix[row.cohort_month][row.period] = row.customers
  })

  const periods = [0, 1, 2, 3, 4, 5]

  return (
    <div>
      <div className="page-title">Cohort Retention</div>
      <div className="page-sub">
        Monthly cohorts showing what % of customers returned in subsequent months.
        Period 0 = month of first purchase.
      </div>

      {isLoading ? (
        <div style={{ ...S.card, ...S.loading }}>Loading…</div>
      ) : (
        <div style={S.card}>
          <div style={S.chartTitle}>Retention Heatmap</div>

          <div style={S.tableWrap}>
            <table style={S.table}>
              <thead>
                <tr>
                  <th style={S.th}>Cohort</th>
                  <th style={S.th}>Size</th>
                  {periods.map(p => (
                    <th key={p} style={S.th}>{p === 0 ? 'Month 0' : `+${p}m`}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cohorts.slice(-12).map(cohort => {
                  const base = matrix[cohort]?.[0] || 1
                  return (
                    <tr key={cohort}>
                      <td style={{ ...S.td, fontWeight: 600, padding: '10px 12px' }}>{cohort}</td>
                      <td style={{ ...S.td, color: 'var(--text2)', padding: '10px 12px' }}>{base}</td>
                      {periods.map(p => {
                        const val = matrix[cohort]?.[p]
                        const pct = val != null ? Math.round((val / base) * 100) : null
                        return (
                          <td key={p} style={{ ...S.td, padding: 4 }}>
                            <div
                              style={{
                                ...S.cohortCell,
                                background: getColor(pct),
                                color: pct != null ? '#fff' : 'var(--text2)',
                              }}
                            >
                              {pct != null ? `${pct}%` : '—'}
                            </div>
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Legend */}
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginTop: 20, fontSize: 12, color: 'var(--text2)' }}>
            <span>Retention:</span>
            {[10, 25, 40, 60, 80, 100].map(v => (
              <div key={v} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <div style={{ width: 24, height: 14, borderRadius: 3, background: getColor(v) }} />
                <span>{v}%</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* How to read */}
      <div style={S.card}>
        <div style={S.chartTitle}>How to read this</div>
        <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.8 }}>
          <p><strong style={{ color: 'var(--text)' }}>Month 0</strong> — always 100%, this is when the cohort first purchased.</p>
          <p><strong style={{ color: 'var(--text)' }}>+1m, +2m…</strong> — % of original cohort that returned each subsequent month.</p>
          <p><strong style={{ color: 'var(--text)' }}>Darker purple</strong> = better retention. A healthy cohort shows &gt;30% at +3m.</p>
          <p style={{ marginTop: 8 }}>Use this to identify whether recent acquisition campaigns are bringing quality customers who return.</p>
        </div>
      </div>
    </div>
  )
}