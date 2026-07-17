import api from './client'

export const fetchCart = () => api.get('/cart').then((res) => res.data)
export const apiAddToCart = (productId, quantity) =>
  api.post('/cart', { productId, quantity }).then((res) => res.data)
export const apiUpdateItem = (productId, quantity) =>
  api.put(`/cart/${productId}`, { quantity }).then((res) => res.data)
export const apiRemoveItem = (productId) =>
  api.delete(`/cart/${productId}`).then((res) => res.data)
export const apiClearCart = () => api.delete('/cart').then((res) => res.data)
