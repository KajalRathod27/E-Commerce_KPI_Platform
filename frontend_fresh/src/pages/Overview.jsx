import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import KpiCard from '../components/KpiCard.jsx'
import Filters from '../components/Filters.jsx'
import {
  fetchKPIs, fetchRevenueTrend,
  fetchCategoryBreakdown, fetchOrderStatus
} from '../api/index.js'

const COLORS = ['#6c63ff', '#00d2a0', '#ffb547', '#ff5c7c', '#4fa3f7']
const fmt    = n => n == null ? '—' : Number(n).toLocaleString('en-IN')
const fmtRs  = n => n == null ? '—' : '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 0 })

const S = {
  kpiGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: 16,
    marginBottom: 24,
  },
  chartCard: {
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
}

export default function Overview() {
  const [filters, setFilters] = useState({ start: '', end: '', category: 'All' })

  const params = {
    ...(filters.start && { start: filters.start }),
    ...(filters.end   && { end:   filters.end   }),
    ...(filters.category !== 'All' && { category: filters.category }),
  }

  const { data: kpis,       isLoading: kL } = useQuery({ queryKey: ['kpis',   params], queryFn: () => fetchKPIs(params) })
  const { data: trend,      isLoading: tL } = useQuery({ queryKey: ['trend',  params], queryFn: () => fetchRevenueTrend(params) })
  const { data: cats,       isLoading: cL } = useQuery({ queryKey: ['cats',   params], queryFn: () => fetchCategoryBreakdown(params) })
  const { data: statusData }                 = useQuery({ queryKey: ['status'],         queryFn: fetchOrderStatus })

  return (
    <div>
      <div className="page-title">Overview</div>
      <div className="page-sub">Revenue, orders and customer KPIs</div>

      <Filters filters={filters} onChange={setFilters} />

      {/* KPI Cards */}
      <div style={S.kpiGrid}>
        <KpiCard title="Total Revenue"    value={fmtRs(kpis?.total_revenue)}    sub="All completed + pending"  color="accent"  />
        <KpiCard title="Total Orders"     value={fmt(kpis?.total_orders)}        sub="Including all statuses"   color="accent2" />
        <KpiCard title="Avg Order Value"  value={fmtRs(kpis?.avg_order_value)}   sub="Per order"                color="blue"    />
        <KpiCard title="Unique Customers" value={fmt(kpis?.unique_customers)}    sub="Distinct buyers"          color="amber"   />
        <KpiCard title="Return Rate"      value={`${kpis?.return_rate ?? '—'}%`} sub="Orders returned"          color="red"     />
      </div>

      {/* Revenue Trend */}
      <div style={S.chartCard}>
        <div style={S.chartTitle}>Monthly Revenue Trend</div>
        {tL ? (
          <div style={S.loading}>Loading…</div>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={trend} margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fill: 'var(--text2)', fontSize: 11 }} />
              <YAxis tick={{ fill: 'var(--text2)', fontSize: 11 }} tickFormatter={v => '₹' + (v / 1000).toFixed(0) + 'K'} />
              <Tooltip
                contentStyle={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 8 }}
                labelStyle={{ color: 'var(--text2)' }}
                formatter={v => ['₹' + Number(v).toLocaleString('en-IN'), 'Revenue']}
              />
              <Legend wrapperStyle={{ color: 'var(--text2)', fontSize: 12 }} />
              <Line type="monotone" dataKey="revenue" stroke="#6c63ff" strokeWidth={2} dot={false} name="Revenue" />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      <div style={S.twoCol}>
        {/* Category Breakdown */}
        <div style={S.chartCard}>
          <div style={S.chartTitle}>Revenue by Category</div>
          {cL ? (
            <div style={S.loading}>Loading…</div>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={cats} layout="vertical" margin={{ left: 20, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                <XAxis type="number" tick={{ fill: 'var(--text2)', fontSize: 11 }} tickFormatter={v => '₹' + (v / 1000).toFixed(0) + 'K'} />
                <YAxis type="category" dataKey="category" tick={{ fill: 'var(--text2)', fontSize: 11 }} width={90} />
                <Tooltip
                  contentStyle={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 8 }}
                  formatter={v => ['₹' + Number(v).toLocaleString('en-IN'), 'Revenue']}
                />
                <Bar dataKey="revenue" radius={[0, 4, 4, 0]}>
                  {(cats || []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Order Status */}
        <div style={S.chartCard}>
          <div style={S.chartTitle}>Order Status Split</div>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={statusData || []}
                dataKey="count"
                nameKey="status"
                cx="50%" cy="50%"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
                label={({ status, percent }) => `${status} ${(percent * 100).toFixed(0)}%`}
                labelLine={{ stroke: 'var(--border)' }}
              >
                {(statusData || []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}