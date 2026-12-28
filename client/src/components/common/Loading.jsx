export default function Loading({ fullPage = false, label = 'Loading...' }) {
  return (
    <div className={fullPage ? 'loading-page' : 'loading-inline'} role="status">
      <span className="spinner" />
      <span>{label}</span>
    </div>
  )
}
