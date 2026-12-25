import { useState } from 'react'
import { ScienceDialog } from './ScienceDialog'

export function ImageLightbox({ src, alt }: { src: string; alt: string }) {
  const [open, setOpen] = useState(false)
  return <>
    <button type="button" className="science-thumbnail" onClick={() => setOpen(true)}
      aria-haspopup="dialog" aria-label={'Phóng to ảnh ' + alt}>
      <img src={src} alt={alt} loading="lazy" />
    </button>
    {open && <ScienceDialog title={alt || 'Ảnh phóng to'} closeLabel="Đóng ảnh phóng to"
      onClose={() => setOpen(false)}>
      <img className="science-full" src={src} alt={alt} />
    </ScienceDialog>}
  </>
}
