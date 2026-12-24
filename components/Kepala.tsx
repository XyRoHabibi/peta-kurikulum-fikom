'use client'
import { Contrast, Users, Volume2, VolumeX } from 'lucide-react'
import { motion } from 'motion/react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { PRODI, type IdProdi } from '@/lib/kurikulum'
import { useSimpanan } from '@/lib/simpanan'
import { bunyi, dengarKlik, KUNCI_SUARA } from '@/lib/suara'
import Cari from './Cari'
import Kontributor from './Kontributor'

/* Tema baru menyapu dari kanan atas dengan sudut 45 derajat, sama seperti belokan garis peta. */
function gantiTema() {
  const akar = document.documentElement
  bunyi.tema(akar.dataset.tema !== 'gelap')
  const ubah = () => { const t = akar.dataset.tema === 'gelap' ? 'terang' : 'gelap'; akar.dataset.tema = t; try { localStorage.setItem('pk-tema-2', JSON.stringify(t)) } catch {} }
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return ubah()
  const bentuk = (j: number) => `polygon(${innerWidth}px 0, ${innerWidth - j}px 0, ${innerWidth}px ${j}px)`
  document.startViewTransition(() => flushSync(ubah)).ready.then(() => {
    akar.animate({ clipPath: [bentuk(0), bentuk(innerWidth + innerHeight)] }, { duration: 750, easing: 'cubic-bezier(.3,.7,.2,1)', pseudoElement: '::view-transition-new(root)' })
  }).catch(() => {})
}

export default function Kepala({ aktif, pilih }: { aktif: IdProdi | null; pilih?: (k: string | null) => void }) {
  const [suara, setSuara] = useSimpanan(KUNCI_SUARA, true)
  const dialog = useRef<HTMLDialogElement>(null), [buka, setBuka] = useState(0)
  useEffect(() => { document.addEventListener('click', dengarKlik, true); return () => document.removeEventListener('click', dengarKlik, true) }, [])
  const tautan = [...Object.values(PRODI).map((p) => ({ id: p.id as string, url: `/${p.id}`, nama: p.nama, pendek: p.id.toUpperCase() })), { id: 'banding', url: '/banding', nama: 'Bandingkan', pendek: 'TI : SI' }]
  const kini = aktif ?? 'banding'
  return (
    <header className="relative z-40 flex h-16 shrink-0 items-center gap-5 bg-kanvas px-6 max-md:gap-2 max-md:px-3">
      <Link href="/ti" onClick={(e) => { if (aktif === 'ti' && pilih) { e.preventDefault(); pilih(null) } }} aria-label="Peta Kurikulum Fikom UMI" className="merek flex shrink-0 items-center gap-3">
        <svg viewBox="0 0 40 40" className="size-10 shrink-0 max-md:size-9" aria-hidden>
          <rect x="1" y="1" width="38" height="38" rx="10" className="fill-[#14463d] dark:fill-[#1f5b50]" />
          <path className="merek-jalur" pathLength={1} d="M10 13h8l6 6v8h6" fill="none" stroke="#fff" strokeWidth="2.6" /><path d="M10 27h7" fill="none" stroke="#fff" strokeWidth="2.6" />
          <circle cx="10" cy="13" r="3.4" fill="#e5a93a" /><circle cx="30" cy="27" r="3.4" fill="#fff" /><circle cx="10" cy="27" r="3.4" fill="#fff" />
        </svg>
        <span className="leading-tight max-lg:hidden"><span className="block text-[17px] font-semibold tracking-[-0.025em] whitespace-nowrap">Peta Kurikulum</span><span className="block text-[13px] whitespace-nowrap text-redup">Fikom UMI</span></span>
      </Link>
      <nav aria-label="Program studi" className="flex shrink-0 rounded-[12px] bg-relung p-1">
        {tautan.map((t) => (
          <Link key={t.id} href={t.url} aria-current={kini === t.id ? 'page' : undefined} aria-label={t.nama} onClick={(e) => { if (aktif === t.id && pilih) { e.preventDefault(); pilih(null) } }}
            className="relative flex h-8.5 items-center rounded-[9px] px-3.5 text-sm font-medium whitespace-nowrap text-redup transition-colors hover:text-tinta aria-[current]:text-tinta max-md:px-2.5">
            {kini === t.id && <motion.span layoutId="prodi" className="absolute inset-0 rounded-[9px] bg-muka shadow-kecil" />}
            <span className="relative max-xl:hidden">{t.nama}</span><span className="relative xl:hidden">{t.pendek}</span>
          </Link>
        ))}
      </nav>
      <div className="ml-auto flex items-center gap-1.5 max-md:gap-0">
        <Cari aktif={aktif} pilih={pilih} />
        <button type="button" data-bunyi="" aria-pressed={suara} aria-label="Suara" title={suara ? 'Matikan suara' : 'Nyalakan suara'} className="tombol-ikon max-md:w-9!" onClick={() => { setSuara(!suara); if (!suara) bunyi.buka() }}>{suara ? <Volume2 size={19} /> : <VolumeX size={19} className="text-redup" />}</button>
        <button type="button" data-bunyi="" onClick={gantiTema} className="tombol-ikon max-md:w-9!" aria-label="Ganti mode gelap atau terang"><Contrast size={19} /></button>
        <button type="button" id="kontributor" data-bunyi="" aria-label="Kontributor" onClick={() => { setBuka((n) => n + 1); dialog.current?.showModal(); bunyi.buka() }} className="tombol-polos max-lg:w-10 max-lg:justify-center max-lg:p-0! max-md:w-9"><Users size={19} aria-hidden /><span className="text-sm max-lg:hidden">Kontributor</span></button>
      </div>
      <Kontributor acuan={dialog} buka={buka} />
    </header>
  )
}
