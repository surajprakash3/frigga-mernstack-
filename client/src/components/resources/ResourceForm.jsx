import { useState } from 'react'
import { RESOURCE_PROVIDERS, RESOURCE_STATUSES, RESOURCE_TYPES } from '../../utils/constants'

const emptyForm = {
  name: '',
  type: 'EC2',
  provider: 'AWS',
  region: '',
  status: 'Running',
  description: '',
}

export default function ResourceForm({ initialValue, onSubmit, onCancel, submitting, serverError }) {
  const [form, setForm] = useState(initialValue ? {
    name: initialValue.name || '',
    type: initialValue.type || 'EC2',
    provider: initialValue.provider || 'AWS',
    region: initialValue.region || '',
    status: initialValue.status || 'Running',
    description: initialValue.description || '',
  } : emptyForm)
  const [errors, setErrors] = useState({})

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }))

  const validate = () => {
    const nextErrors = {}
    if (form.name.trim().length < 2) nextErrors.name = 'Name must be at least 2 characters.'
    if (form.name.trim().length > 100) nextErrors.name = 'Name must be 100 characters or fewer.'
    if (!form.region.trim()) nextErrors.region = 'Region is required.'
    if (form.description.length > 500) nextErrors.description = 'Description must be 500 characters or fewer.'
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const submit = (event) => {
    event.preventDefault()
    if (validate()) onSubmit(form)
  }

  return (
    <form className="resource-form" onSubmit={submit}>
      {serverError && <div className="alert alert-error">{serverError}</div>}
      <label>
        <span>Name</span>
        <input value={form.name} onChange={(event) => update('name', event.target.value)} maxLength={100} />
        {errors.name && <small className="field-error">{errors.name}</small>}
      </label>
      <div className="form-grid">
        <label>
          <span>Type</span>
          <select value={form.type} onChange={(event) => update('type', event.target.value)}>
            {RESOURCE_TYPES.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
        <label>
          <span>Provider</span>
          <select value={form.provider} onChange={(event) => update('provider', event.target.value)}>
            {RESOURCE_PROVIDERS.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
      </div>
      <div className="form-grid">
        <label>
          <span>Region</span>
          <input value={form.region} onChange={(event) => update('region', event.target.value)} placeholder="e.g. us-east-1" />
          {errors.region && <small className="field-error">{errors.region}</small>}
        </label>
        <label>
          <span>Status</span>
          <select value={form.status} onChange={(event) => update('status', event.target.value)}>
            {RESOURCE_STATUSES.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
      </div>
      <label>
        <span>Description</span>
        <textarea value={form.description} onChange={(event) => update('description', event.target.value)} maxLength={500} rows={4} />
        {errors.description && <small className="field-error">{errors.description}</small>}
      </label>
      <div className="modal-actions">
        <button className="button button-secondary" type="button" onClick={onCancel} disabled={submitting}>Cancel</button>
        <button className="button button-primary" type="submit" disabled={submitting}>
          {submitting ? 'Saving...' : initialValue ? 'Save changes' : 'Create resource'}
        </button>
      </div>
    </form>
  )
}
