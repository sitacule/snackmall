import axios from 'axios'

// 배포 시 VITE_API_BASE_URL로 백엔드 주소 지정 (예: https://api.example.com/api)
// 미설정 시 '/api' — 개발에서는 vite 프록시가 백엔드로 전달
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export default api
