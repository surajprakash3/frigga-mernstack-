import { X } from 'lucide-react'
import Sidebar from './Sidebar'

export default function MobileSidebar({ open, onClose }) {
  if (!open) return null
  return (
    <div className="mobile-overlay" role="dialog" aria-modal="true">
      <button className="overlay-dismiss" type="button" aria-label="Close navigation" onClick={onClose} />
      <Sidebar mobile onNavigate={onClose} />
      <button className="mobile-close" type="button" aria-label="Close menu" onClick={onClose}>
        <X size={20} />
      </button>
    </div>
  )
}
