import { useCallback, useState } from 'react'
import { resourceService } from '../services/resourceService'
import { getApiError } from '../utils/formatters'

export function useResources(initialParams = {}) {
  const [resources, setResources] = useState([])
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const loadResources = useCallback(async (params = initialParams) => {
    setLoading(true)
    setError('')
    try {
      const response = await resourceService.list(params)
      setResources(response.data.resources || [])
      setPagination({
        total: response.data.total || 0,
        page: response.data.page || 1,
        pages: response.data.pages || 1,
      })
    } catch (err) {
      setError(getApiError(err, 'Unable to load resources'))
    } finally {
      setLoading(false)
    }
  }, [initialParams])

  return { resources, pagination, loading, error, loadResources }
}
