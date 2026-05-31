import axios from 'axios'

const BASE = import.meta.env.VITE_API_URL || ''

const api = axios.create({ baseURL: BASE })

export const fetchKPIs = (params = {}) =>
  api.get('/api/kpis', { params }).then(r => r.data)

export const fetchRevenueTrend = (params = {}) =>
  api.get('/api/revenue-trend', { params }).then(r => r.data)

export const fetchCategoryBreakdown = (params = {}) =>
  api.get('/api/category-breakdown', { params }).then(r => r.data)

export const fetchFunnel = () =>
  api.get('/api/funnel').then(r => r.data)

export const fetchRFM = () =>
  api.get('/api/rfm').then(r => r.data)

export const fetchRFMSummary = () =>
  api.get('/api/rfm-summary').then(r => r.data)

export const fetchCohort = () =>
  api.get('/api/cohort').then(r => r.data)

export const fetchTopProducts = (limit = 10) =>
  api.get('/api/top-products', { params: { limit } }).then(r => r.data)

export const fetchDailyOrders = () =>
  api.get('/api/daily-orders').then(r => r.data)

export const fetchCityDistribution = () =>
  api.get('/api/city-distribution').then(r => r.data)

export const fetchOrderStatus = () =>
  api.get('/api/order-status').then(r => r.data)

export const fetchRevenueByWeekday = () =>
  api.get('/api/revenue-by-weekday').then(r => r.data)
