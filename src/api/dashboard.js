import client from './client'

export const fetchExecutiveDashboard = () =>
  client.get('/dashboard/executive').then(r => r.data.data)

export const fetchShippingPerformance = () =>
  client.get('/dashboard/shipping-performance').then(r => r.data.data)

export const fetchSalesByCategory = () =>
  client.get('/dashboard/sales-by-category').then(r => r.data.data)

export const fetchMonthlyTrend = () =>
  client.get('/dashboard/monthly-trend').then(r => r.data.data)

export const fetchKpiByMarket = () =>
  client.get('/dashboard/market').then(r => r.data.data)
