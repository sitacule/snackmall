import api from './client'

export const createUser = (data) => api.post('/users', data).then((res) => res.data)
export const getUsers = () => api.get('/users').then((res) => res.data)
export const deleteUser = (id) => api.delete(`/users/${id}`).then((res) => res.data)
