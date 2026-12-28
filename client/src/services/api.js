import axios from 'axios'

const fallbackApiUrl = import.meta.env.DEV
  ? 'http://localhost:5000/api'
  : 'https://cloudops-mernstack.onrender.com/api'

const rawBaseUrl = (import.meta.env.VITE_API_URL || fallbackApiUrl).trim().replace(/\/+$/, '')
const baseURL = rawBaseUrl.endsWith('/api') ? rawBaseUrl : `${rawBaseUrl}/api`

const api = axios.create({
  baseURL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('cloudops_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      sessionStorage.removeItem('cloudops_token')
      window.dispatchEvent(new Event('cloudops:unauthorized'))
    }
    return Promise.reject(error)
  },
)

export default api
