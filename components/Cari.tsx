'use client'
import { Search } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import { cocok, PRODI, type IdProdi } from '@/lib/kurikulum'

export default function Cari({ aktif, pilih }: { aktif: IdProdi | null; pilih?: (k: string | null) => void }) {
  const [q, setQ] = useState(''), [fokus, setFokus] = useState(false), [ke, setKe] = useState(0)
  const input = useRef<HTMLInputElement>(null), router = useRouter()
  const kunci = q.trim().toLowerCase()
  const hasil = useMemo(() => {
    if (!kunci) return []
    const urut: IdProdi[] = aktif === 'si' ? ['si', 'ti'] : ['ti', 'si']
    return urut.flatMap((id) => PRODI[id].mk.filter((c) => cocok(c, kunci)).map((c) => ({ id, c }))).slice(0, 12)
  }, [kunci, aktif])

  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      const el = document.activeElement
      if ((e.key === '/' && !(el instanceof HTMLInputElement)) || (e.key === 'k' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); input.current?.focus() }
    }
    addEventListener('keydown', f)
    return () => removeEventListener('keydown', f)
  }, [])

  const tutup = () => { setQ(''); setKe(0); input.current?.blur() }
  const ambil = (i: number) => {
    const h = hasil[i]
    if (!h) return
    tutup()
    if (h.id === aktif && pilih) pilih(h.c.kode)
    else router.push(`/${h.id}?mk=${h.c.kode}`)
  }
  const buka = fokus && !!kunci
  return (
    <div className="group relative w-75 max-xl:w-60 max-md:static max-md:w-auto">
      <button type="button" className="tombol-ikon md:hidden" aria-label="Cari mata kuliah" onClick={() => input.current?.focus()}><Search size={19} /></button>
      <div className="max-md:pointer-events-none max-md:absolute max-md:inset-x-3 max-md:top-2.5 max-md:z-10 max-md:opacity-0 max-md:focus-within:pointer-events-auto max-md:focus-within:opacity-100">
        <Search size={17} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-redup" aria-hidden />
        <input ref={input} value={q} type="search" role="combobox" aria-expanded={buka} aria-controls="hasil-cari" aria-autocomplete="list" aria-label="Cari mata kuliah"
          aria-activedescendant={buka && hasil[ke] ? `hasil-${ke}` : undefined} placeholder="Cari mata kuliah" autoComplete="off"
          className="h-10 w-full rounded-lg bg-muka pr-10 pl-9.5 ring-1 ring-garis transition-shadow outline-none ring-inset placeholder:text-redup hover:ring-redup/50 focus:ring-2 focus:ring-kawat max-md:text-base"
          onChange={(e) => { setQ(e.target.value); setKe(0) }} onFocus={() => setFokus(true)} onBlur={() => setFokus(false)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') { e.preventDefault(); e.nativeEvent.stopImmediatePropagation(); tutup() }
            else if (e.key === 'Enter') ambil(ke)
            else if (hasil.length && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
              e.preventDefault()
              const n = (ke + (e.key === 'ArrowDown' ? 1 : -1) + hasil.length) % hasil.length
              setKe(n); document.getElementById(`hasil-${n}`)?.scrollIntoView({ block: 'nearest' })
            }
          }} />
        <kbd className="pointer-events-none absolute top-1/2 right-2.5 grid size-5.5 -translate-y-1/2 place-items-center rounded-[5px] bg-sorot font-sans text-xs text-redup group-focus-within:hidden max-md:hidden">/</kbd>
      </div>
      {buka && (
        <ul id="hasil-cari" role="listbox" aria-label="Hasil pencarian" onMouseDown={(e) => e.preventDefault()}
          className="melayang absolute top-12 left-0 z-50 max-h-[min(500px,70dvh)] w-110 overflow-auto p-2 max-md:inset-x-2 max-md:top-15 max-md:w-auto">
          {hasil.map(({ id, c }, i) => (
            <li key={id + c.kode} id={`hasil-${i}`} role="option" aria-selected={i === ke} onClick={() => ambil(i)} onMouseMove={() => i !== ke && setKe(i)}
              className="grid cursor-pointer grid-cols-[42px_1fr] items-center gap-3 rounded-lg p-2 aria-selected:bg-sorot">
              <span className={`lencana size-10.5 text-base ${c.wajib ? `s${c.semester}` : 'sp'} transition-transform ${i === ke ? '-rotate-5' : ''}`}>{c.wajib ? c.semester : 'P'}</span>
              <span><span className="block leading-snug font-medium">{c.nama}</span><span className="text-[13px] text-redup">{PRODI[id].nama}, {c.kode}</span></span>
            </li>
          ))}
          {!hasil.length && <li className="p-3 text-redup">Tidak ada yang cocok. Coba kata lain, kode, atau singkatan seperti PBO.</li>}
        </ul>
      )}
    </div>
  )
}
