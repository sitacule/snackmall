import api from './client'

export const createOrder = (payload) =>
  api.post('/orders', payload).then((res) => res.data)
export const getMyOrders = () => api.get('/orders').then((res) => res.data)
export const getOrder = (id) => api.get(`/orders/${id}`).then((res) => res.data)
export const cancelOrder = (id) =>
  api.patch(`/orders/${id}/cancel`).then((res) => res.data)

// 관리자 전용
export const getAllOrders = () => api.get('/orders/admin').then((res) => res.data)
export const updateOrderStatus = (id, status) =>
  api.put(`/orders/${id}/status`, { status }).then((res) => res.data)
