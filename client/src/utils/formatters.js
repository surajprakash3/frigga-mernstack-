export const formatDate = (value) => {
  if (!value) return '-'
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(value))
}

export const getApiError = (error, fallback = 'Something went wrong') =>
  error?.response?.data?.message || fallback
