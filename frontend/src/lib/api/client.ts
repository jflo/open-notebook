import axios, { AxiosResponse } from 'axios'
import { getConfig } from '@/lib/config'

// Default timeout in milliseconds (10 minutes)
// This is used initially before config is loaded
const DEFAULT_TIMEOUT_MS = 600000

// API client with runtime-configurable base URL and timeout
// The base URL and timeout are fetched from the API config endpoint on first request
// Timeout is configurable via LLM_TIMEOUT env var on the backend (in seconds)
// Note: Frontend uses milliseconds, backend uses seconds
// Local LLMs can take several minutes for complex questions with large contexts
export const apiClient = axios.create({
  timeout: DEFAULT_TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: false,
})

// Request interceptor to add base URL, timeout, and auth header
apiClient.interceptors.request.use(async (config) => {
  // Set the base URL and timeout dynamically from runtime config
  if (!config.baseURL) {
    const appConfig = await getConfig()
    config.baseURL = `${appConfig.apiUrl}/api`
    // Convert timeout from seconds (backend) to milliseconds (axios)
    config.timeout = appConfig.llmTimeout * 1000
  }

  if (typeof window !== 'undefined') {
    const authStorage = localStorage.getItem('auth-storage')
    if (authStorage) {
      try {
        const { state } = JSON.parse(authStorage)
        if (state?.token) {
          config.headers.Authorization = `Bearer ${state.token}`
        }
      } catch (error) {
        console.error('Error parsing auth storage:', error)
      }
    }
  }

  // Handle FormData vs JSON content types
  if (config.data instanceof FormData) {
    // Remove any Content-Type header to let browser set multipart boundary
    delete config.headers['Content-Type']
  } else if (config.method && ['post', 'put', 'patch'].includes(config.method.toLowerCase())) {
    config.headers['Content-Type'] = 'application/json'
  }

  return config
})

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear auth and redirect to login
      if (typeof window !== 'undefined') {
        localStorage.removeItem('auth-storage')
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export default apiClient