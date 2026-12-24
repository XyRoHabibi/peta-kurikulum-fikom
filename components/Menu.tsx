'use client'
import { ChevronDown } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'

export default function Menu({ label, className, lebar = 'w-80', kanan, children }: { kanan?: boolean; label: ReactNode; className: string; lebar?: string; children: (tutup: () => void) => ReactNode }) {
  const [buka, setBuka] = useState(false), akar = useRef<HTMLDivElement>(null), tombol = useRef<HTMLButtonElement>(null), id = useId()
  useEffect(() => {
    if (!buka) return
    const f = (e: PointerEvent) => { if (!akar.current?.contains(e.target as Node)) setBuka(false) }
    addEventListener('pointerdown', f, true)
    return () => removeEventListener('pointerdown', f, true)
  }, [buka])
  return (
    <div ref={akar} className="relative shrink-0 max-md:static" onKeyDown={(e) => { if (e.key === 'Escape' && buka) { e.preventDefault(); e.stopPropagation(); e.nativeEvent.stopImmediatePropagation(); setBuka(false); tombol.current?.focus() } }}>
      <button ref={tombol} type="button" className={className} aria-expanded={buka} aria-controls={id} onClick={() => setBuka(!buka)}>
        <span className="truncate">{label}</span><ChevronDown size={16} className={`shrink-0 opacity-60 transition-transform duration-300 ${buka ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      <AnimatePresence>
        {buka && (
          <motion.div id={id} initial={{ opacity: 0, y: -8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.98 }} transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className={`melayang absolute top-[calc(100%+8px)] ${kanan ? 'right-0 origin-top-right' : 'left-0 origin-top-left'} z-50 max-h-[70dvh] overflow-auto p-2 max-md:fixed max-md:inset-x-2 max-md:top-27 max-md:w-auto ${lebar}`}>
            {children(() => setBuka(false))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
