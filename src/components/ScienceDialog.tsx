import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import './science.css'

interface DialogProps {
  title: string
  closeLabel: string
  onClose: () => void
  children: ReactNode
}

export function ScienceDialog({ title, closeLabel, onClose, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog ref={ref} className="science-dialog" aria-label={title}
    onCancel={event => { event.preventDefault(); onClose() }}
    onClick={event => { if (event.target === event.currentTarget) onClose() }}>
    <div>
      <button type="button" aria-label={closeLabel} onClick={onClose}><X aria-hidden /></button>
      {children}
    </div>
  </dialog>
}
