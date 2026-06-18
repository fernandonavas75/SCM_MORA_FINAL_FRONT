import client from './client'

export const fetchProducts = (params = {}) =>
  client.get('/products', { params }).then(r => r.data)

export const fetchProduct = (id) =>
  client.get(`/products/${id}`).then(r => r.data.data)
