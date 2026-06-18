import client from './client'

export const fetchOrders = (params = {}) =>
  client.get('/orders', { params }).then(r => r.data)

export const fetchOrder = (id) =>
  client.get(`/orders/${id}`).then(r => r.data.data)
