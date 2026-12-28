import { useCallback, useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { resourceService } from '../services/resourceService'
import { getApiError, formatDate } from '../utils/formatters'
import ResourceFilters from '../components/resources/ResourceFilters'
import ResourceTable from '../components/resources/ResourceTable'
import ResourceModal from '../components/resources/ResourceModal'
import ResourceForm from '../components/resources/ResourceForm'
import DeleteConfirmation from '../components/resources/DeleteConfirmation'
import StatusBadge from '../components/common/StatusBadge'
import Loading from '../components/common/Loading'
import ErrorMessage from '../components/common/ErrorMessage'

export default function Resources() {
  const [resources, setResources] = useState([])
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 })
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [status, setStatus] = useState('')
  const [type, setType] = useState('')
  const [page, setPage] = useState(1)
  const [limit] = useState(10)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [selected, setSelected] = useState(null)
  const [viewing, setViewing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [deletingResource, setDeletingResource] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 300)
    return () => clearTimeout(timer)
  }, [search])

  const loadResources = useCallback(async (requestedPage) => {
    setLoading(true)
    setError('')
    try {
      const response = await resourceService.list({
        search: debouncedSearch,
        status,
        type,
        page: requestedPage,
        limit,
      })
      const fetched = response.data.resources || []
      const total = response.data.total || 0
      const pages = response.data.pages || 1
      if (fetched.length === 0 && requestedPage > 1 && total > 0) {
        setPage(pages)
        return
      }
      setResources(fetched)
      setPagination({
        total,
        page: response.data.page || requestedPage,
        pages,
      })
    } catch (err) {
      setError(getApiError(err, 'Unable to load resources'))
    } finally {
      setLoading(false)
    }
  }, [debouncedSearch, status, type, limit])

  useEffect(() => {
    loadResources(page)
  }, [page, loadResources])

  const openCreate = () => {
    setSelected(null)
    setFormError('')
    setFormOpen(true)
  }

  const openEdit = (resource) => {
    setSelected(resource)
    setFormError('')
    setFormOpen(true)
  }

  const submitForm = async (payload) => {
    setSubmitting(true)
    setFormError('')
    try {
      if (selected) {
        await resourceService.update(selected._id, payload)
        setNotice('Resource updated successfully.')
      } else {
        await resourceService.create(payload)
        setNotice('Resource created successfully.')
      }
      setFormOpen(false)
      setSelected(null)
      await loadResources(page)
    } catch (err) {
      setFormError(getApiError(err, 'Unable to save resource'))
    } finally {
      setSubmitting(false)
    }
  }

  const confirmDelete = async () => {
    if (!deleting) return
    setDeletingResource(true)
    try {
      await resourceService.remove(deleting._id)
      setNotice('Resource deleted successfully.')
      setDeleting(null)
      await loadResources(page)
    } catch (err) {
      setError(getApiError(err, 'Unable to delete resource'))
      setDeleting(null)
    } finally {
      setDeletingResource(false)
    }
  }

  return (
    <div className="page-content">
      <section className="page-heading">
        <div>
          <p className="eyebrow">Infrastructure</p>
          <h2>Resources</h2>
        </div>
        <button className="button button-primary" type="button" onClick={openCreate}>
          <Plus size={17} /> Add resource
        </button>
      </section>

      {notice && (
        <div className="alert alert-success" role="status">
          {notice}
          <button type="button" aria-label="Dismiss" onClick={() => setNotice('')}>×</button>
        </div>
      )}
      <ErrorMessage message={error} />

      <section className="panel resource-panel">
        <ResourceFilters
          search={search}
          status={status}
          type={type}
          onSearch={(value) => { setSearch(value); setPage(1) }}
          onStatus={(value) => { setStatus(value); setPage(1) }}
          onType={(value) => { setType(value); setPage(1) }}
          onRefresh={() => loadResources(page)}
        />

        {loading ? (
          <Loading label="Loading resources..." />
        ) : (
          <ResourceTable
            resources={resources}
            onView={setViewing}
            onEdit={openEdit}
            onDelete={setDeleting}
          />
        )}

        <footer className="pagination">
          <span>{pagination.total} resource{pagination.total === 1 ? '' : 's'}</span>
          <div>
            <button type="button" className="button button-secondary" disabled={page <= 1 || loading} onClick={() => setPage((value) => value - 1)}>Previous</button>
            <span>Page {pagination.page} of {pagination.pages}</span>
            <button type="button" className="button button-secondary" disabled={page >= pagination.pages || loading} onClick={() => setPage((value) => value + 1)}>Next</button>
          </div>
        </footer>
      </section>

      <ResourceModal open={formOpen} title={selected ? 'Edit resource' : 'Add resource'} onClose={() => setFormOpen(false)}>
        <ResourceForm
          key={selected?._id || 'new-resource'}
          initialValue={selected}
          onSubmit={submitForm}
          onCancel={() => setFormOpen(false)}
          submitting={submitting}
          serverError={formError}
        />
      </ResourceModal>

      <DeleteConfirmation
        resource={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
        deleting={deletingResource}
      />

      <ResourceModal open={Boolean(viewing)} title="Resource details" onClose={() => setViewing(null)}>
        {viewing && (
          <div className="resource-details">
            <div><span>Name</span><strong>{viewing.name}</strong></div>
            <div><span>Type</span><strong>{viewing.type}</strong></div>
            <div><span>Provider</span><strong>{viewing.provider}</strong></div>
            <div><span>Region</span><strong>{viewing.region}</strong></div>
            <div><span>Status</span><StatusBadge status={viewing.status} /></div>
            <div><span>Created</span><strong>{formatDate(viewing.createdAt)}</strong></div>
            <div className="detail-description"><span>Description</span><p>{viewing.description || 'No description'}</p></div>
          </div>
        )}
      </ResourceModal>
    </div>
  )
}
