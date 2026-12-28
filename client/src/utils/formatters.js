export const formatDate = (value) => {
  if (!value) return '-'
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(value))
}

export const getApiError = (error, fallback = 'Something went wrong') => {
  if (error?.response?.data?.message) return error.response.data.message
  if (error?.code === 'ECONNABORTED') {
    return 'Request timed out. The server may be waking up—please try again.'
  }
  if (error?.isAxiosError && !error?.response) {
    return 'Network/CORS error: unable to reach the API server.'
  }
  return fallback
}
