import api from './client'

export const login = (data) => api.post('/auth/login', data).then((res) => res.data)
export const getMe = () => api.get('/auth/me').then((res) => res.data)
