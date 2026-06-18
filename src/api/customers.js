import client from './client'

export const fetchCustomers = (params = {}) =>
  client.get('/customers', { params }).then(r => r.data)

export const fetchCustomer = (id) =>
  client.get(`/customers/${id}`).then(r => r.data.data)
