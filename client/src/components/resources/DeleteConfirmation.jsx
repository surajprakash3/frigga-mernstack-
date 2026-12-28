import ResourceModal from './ResourceModal'

export default function DeleteConfirmation({ resource, onConfirm, onCancel, deleting }) {
  return (
    <ResourceModal open={Boolean(resource)} title="Delete resource" onClose={onCancel}>
      <div className="delete-confirm">
        <p>Delete <strong>{resource?.name}</strong>? This action cannot be undone.</p>
        <div className="modal-actions">
          <button className="button button-secondary" type="button" onClick={onCancel} disabled={deleting}>Cancel</button>
          <button className="button button-danger" type="button" onClick={onConfirm} disabled={deleting}>
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </ResourceModal>
  )
}
