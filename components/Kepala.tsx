'use client'
import { ArrowLeftRight, Check, Contrast, Users, Volume2, VolumeX } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { PRODI, type IdProdi } from '@/lib/kurikulum'
import { useSimpanan } from '@/lib/simpanan'
import { bunyi, dengarKlik, KUNCI_SUARA } from '@/lib/suara'
import Cari from './Cari'
import Kontributor from './Kontributor'
import Menu from './Menu'

function gantiTema(e: React.MouseEvent) {
  const akar = document.documentElement
  bunyi.tema(akar.dataset.tema !== 'gelap')
  const ubah = () => { const t = akar.dataset.tema === 'gelap' ? 'terang' : 'gelap'; akar.dataset.tema = t; try { localStorage.setItem('pk-tema-2', JSON.stringify(t)) } catch {} }
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return ubah()
  const r = e.currentTarget.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2
  document.startViewTransition(() => flushSync(ubah)).ready.then(() => {
    akar.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${Math.hypot(Math.max(x, innerWidth - x), innerHeight)}px at ${x}px ${y}px)`] },
      { duration: 650, easing: 'cubic-bezier(.16,1,.3,1)', pseudoElement: '::view-transition-new(root)' })
  }).catch(() => {})
}

export default function Kepala({ aktif, pilih }: { aktif: IdProdi | null; pilih?: (k: string | null) => void }) {
  const [suara, setSuara] = useSimpanan(KUNCI_SUARA, true)
  const dialog = useRef<HTMLDialogElement>(null), [buka, setBuka] = useState(0)
  const bukaKontributor = () => { setBuka((n) => n + 1); dialog.current?.showModal(); bunyi.buka() }
  useEffect(() => { document.addEventListener('click', dengarKlik, true); return () => document.removeEventListener('click', dengarKlik, true) }, [])
  return (
    <header className="relative z-40 flex h-15 shrink-0 items-center gap-4 bg-muka px-6 max-md:gap-1 max-md:px-3">
      <div className="flex flex-1 items-center max-md:flex-none">
        <Link href="/ti" onClick={(e) => { if (aktif === 'ti' && pilih) { e.preventDefault(); pilih(null) } }} aria-label="Peta Kurikulum Fikom UMI" className="merek flex items-center gap-3">
          <svg viewBox="0 0 32 32" className="w-8 shrink-0" aria-hidden>
            <rect width="32" height="32" rx="8" className="fill-[#10312b] dark:fill-[#1d4a41]" />
            <path className="alur" pathLength={1} d="M9 9.5c8 0 6 13 14 13" /><path className="alur" pathLength={1} d="M9 9.5h14" />
            <circle cx="9" cy="9.5" r="3.4" fill="#e5a93a" /><circle cx="23" cy="9.5" r="3.4" fill="#fff" /><circle cx="23" cy="22.5" r="3.4" fill="#fff" />
          </svg>
          <span className="flex items-center gap-3 max-md:hidden">
            <span className="text-[19px] font-semibold tracking-[-0.03em] whitespace-nowrap">Peta Kurikulum</span>
            <span className="border-l border-garis pl-3 text-[13px] leading-tight whitespace-nowrap text-redup max-xl:hidden">Fakultas Ilmu Komputer<br />Universitas Muslim Indonesia</span>
          </span>
        </Link>
      </div>
      <div className="flex min-w-0 items-center gap-2 max-md:flex-1">
        <Menu className="tombol-polos max-w-52 text-[15px]" label={aktif ? PRODI[aktif].nama : 'Pilih prodi'}>
          {(tutup) => <>
            {Object.values(PRODI).map((p) => {
              const w = p.mk.filter((c) => c.wajib).length
              return (
                <Link key={p.id} href={`/${p.id}`} onClick={(e) => { tutup(); if (aktif === p.id && pilih) { e.preventDefault(); pilih(null) } }} aria-current={aktif === p.id ? 'page' : undefined} className="butir">
                  <span><span className="block font-medium">{p.nama}</span><span className="text-[13px] text-redup">{w} wajib, {p.mk.length - w} pilihan</span></span>
                  {aktif === p.id && <Check size={18} className="text-kawat" aria-hidden />}
                </Link>
              )
            })}
            <Link href="/banding" onClick={tutup} className="butir md:hidden"><span className="font-medium">Bandingkan TI dan SI</span></Link>
            <button type="button" data-bunyi="" onClick={() => { tutup(); bukaKontributor() }} className="butir md:hidden"><span className="font-medium">Kontributor</span></button>
          </>}
        </Menu>
        <Cari aktif={aktif} pilih={pilih} />
      </div>
      <div className="flex flex-1 items-center justify-end gap-2 max-md:flex-none max-md:gap-0">
        <button type="button" data-bunyi="" aria-pressed={suara} aria-label="Suara" title={suara ? 'Matikan suara' : 'Nyalakan suara'} className="tombol-ikon" onClick={() => { setSuara(!suara); if (!suara) bunyi.buka() }}>{suara ? <Volume2 size={19} /> : <VolumeX size={19} className="text-redup" />}</button>
        <button type="button" data-bunyi="" onClick={gantiTema} className="tombol-ikon" aria-label="Ganti mode gelap atau terang"><Contrast size={19} /></button>
        <button type="button" id="kontributor" data-bunyi="" onClick={bukaKontributor} aria-label="Kontributor" className="tombol-polos max-xl:w-10 max-xl:justify-center max-xl:p-0 max-md:hidden"><Users size={19} className="xl:hidden" aria-hidden /><span className="max-xl:hidden">Kontributor</span></button>
        <Link href="/banding" aria-label="Bandingkan TI dan SI" className="tombol max-lg:px-3 max-md:hidden"><ArrowLeftRight size={16} aria-hidden /><span className="max-xl:hidden">Bandingkan TI dan SI</span><span className="max-lg:hidden xl:hidden">Bandingkan</span></Link>
      </div>
      <Kontributor acuan={dialog} buka={buka} />
    </header>
  )
}
