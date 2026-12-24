'use client'
import { ArrowUpRight, Check, Copy, X } from 'lucide-react'
import { animate, motion, useMotionValue, useReducedMotion } from 'motion/react'
import Image from 'next/image'
import { useEffect, useState, type ReactNode, type RefObject } from 'react'
import { JALUR, KONTRIBUTOR, type Orang } from '@/lib/kontributor'
import { bunyi } from '@/lib/suara'

const polos = (u: string) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')

function Salin({ teks }: { teks: string }) {
  const [sudah, setSudah] = useState(false)
  useEffect(() => { if (!sudah) return; const t = setTimeout(() => setSudah(false), 1800); return () => clearTimeout(t) }, [sudah])
  return (
    <button type="button" className="tombol-ikon -mr-1.5 size-8!" aria-label={sudah ? 'Email tersalin' : 'Salin email'}
      onClick={() => navigator.clipboard?.writeText(teks).then(() => setSudah(true), () => {})}>{sudah ? <Check size={16} className="text-nyala" /> : <Copy size={15} />}</button>
  )
}

/** Kartu pengenal yang tergantung pada tali. Bisa ditarik ke samping dengan mouse, lalu berayun kembali seperti bandul. */
function Bandul({ i, children }: { i: number; children: ReactNode }) {
  const putar = useMotionValue(0), diam = useReducedMotion()
  const ayun = (dari: number, laju = 0) => animate(putar, [dari, 0], { type: 'spring', stiffness: 55, damping: 3.6, mass: 1.1, velocity: laju })
  useEffect(() => {
    if (diam) return
    const a = ayun(i % 2 ? 11 : -11)
    return () => a.stop()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <motion.li className="bandul" style={{ rotate: putar }}
      onPan={(e, p) => { if (!diam && e.pointerType === 'mouse') { putar.stop(); putar.set(Math.max(-28, Math.min(28, -p.offset.x * 0.14))) } }}
      onPanEnd={(e) => { if (!diam && e.pointerType === 'mouse') { ayun(putar.get()); bunyi.semester(1 + (i % 8)) } }}>
      <span className="tali" aria-hidden /><span className="kait" aria-hidden />
      {children}
    </motion.li>
  )
}

const Rute = () => (
  <svg viewBox="0 0 280 150" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
    <g fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="1.6"><path d="M-10 34H52L84 66V112L98 126H290" /><path d="M-10 122H40L62 100V44L82 24H214L236 46H290" /></g>
    <path d="M-10 78H290" fill="none" stroke="#ffcf00" strokeOpacity=".75" strokeWidth="1.8" /><circle cx="42" cy="78" r="4" fill="#ffcf00" /><circle cx="238" cy="78" r="4" fill="#ffcf00" />
  </svg>
)

function Kartu({ o, i }: { o: Orang; i: number }) {
  const kontak = [
    ['Portofolio', o.web && /^https?:/i.test(o.web) ? o.web : o.web && '', o.web && polos(o.web)], ['Email', o.email && `mailto:${o.email}`, o.email],
    ['LinkedIn', o.linkedin && `https://www.linkedin.com/in/${o.linkedin}`, o.linkedin], ['GitHub', o.github && `https://github.com/${o.github}`, o.github],
  ].filter((k) => k[1] !== undefined)
  const inisial = o.nama.split(/\s+/).map((k) => k[0]).slice(0, 2).join('').toUpperCase()
  return (
    <Bandul i={i}>
      <article className="pengenal">
        <div className="pengenal-atas">
          <Rute />
          {o.foto ? <Image src={o.foto} alt="" width={104} height={104} className="potret object-cover" draggable={false} /> : <span className="potret" aria-hidden>{inisial}</span>}
        </div>
        <div className="px-5 pt-4 pb-4 text-center">
          <h3 className="text-[20px] leading-tight font-medium tracking-[-0.02em] text-balance">{o.nama}</h3>
          <p className="mt-1.5 flex items-center justify-center gap-2 text-sm"><span>{o.peran}</span>{o.pembuat && <span className="rounded-md bg-sinyal px-2 py-0.5 text-[12px] font-semibold text-[#161616]">Pembuat</span>}</p>
          <p className="mt-1 text-[13px] text-redup">{o.prodi}</p>
        </div>
        {kontak.length > 0 && (
          <dl className="sobek px-5 pt-2.5 pb-3.5 text-[13.5px]">
            {kontak.map(([label, url, teks]) => (
              <div key={label} className="flex h-9 items-center gap-2"><dt className="w-16.5 shrink-0 text-redup">{label}</dt>
                <dd className="flex min-w-0 flex-1 items-center justify-between gap-1">
                  {url ? <a href={url} draggable={false} target={label === 'Email' ? undefined : '_blank'} rel="noreferrer" className="group flex min-w-0 flex-1 items-center gap-1 font-medium hover:underline"><span className="truncate">{teks}</span>{label !== 'Email' && <ArrowUpRight size={15} className="ml-auto shrink-0 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />}</a> : <span className="text-redup">Belum diisi</span>}
                  {label === 'Email' && url && <Salin teks={o.email!} />}
                </dd></div>))}
          </dl>)}
      </article>
    </Bandul>
  )
}

/** Kartu ajakan: menjelaskan alur dari membantu sampai kartunya terpasang. */
function KartuAlur({ i }: { i: number }) {
  const [aktif, setAktif] = useState(JALUR[0].id)
  return (
    <Bandul i={i}>
      <article className="pengenal px-5 pt-8 pb-5">
        <h3 className="text-center text-[20px] leading-tight font-medium tracking-[-0.02em]">Mau jadi kontributor?</h3>
        <p className="mt-1 text-center text-[13.5px] text-redup">Bantu dulu, kartunya menyusul.</p>
        <div role="group" aria-label="Cara membantu" className="mt-4 grid grid-cols-2 rounded-[10px] bg-relung p-0.75">
          {JALUR.map((j) => <button key={j.id} type="button" aria-pressed={aktif === j.id} onClick={() => setAktif(j.id)} className="relative h-8.5 text-[13.5px] font-medium text-redup transition-colors aria-pressed:text-tinta max-md:h-10">
            {aktif === j.id && <motion.span layoutId="jalur-bantu" className="absolute inset-0 rounded-[8px] bg-muka shadow-kecil" />}<span className="relative">{j.nama}</span></button>)}
        </div>
        {/* Kedua jalur ditumpuk supaya tinggi kartu tidak melompat saat berpindah. */}
        <div className="mt-5 grid">
          {JALUR.map((j) => (
            <div key={j.id} data-jalur={j.id} className={`flex flex-col [grid-area:1/1] ${aktif === j.id ? '' : 'invisible'}`}>
              <ol className="langkah flex-1">
                {j.langkah.map(([judul, ket], n) => <li key={judul}><span className="nomor" aria-hidden>{n + 1}</span><p className="font-medium">{judul}</p><p className="text-[13px] leading-snug text-redup">{ket}</p></li>)}
                <li><span className="nomor nomor-akhir" aria-hidden><Check size={14} strokeWidth={3} /></span><p className="font-medium text-balance">{j.hasil}</p></li>
              </ol>
              <a href={j.url} target={j.url.startsWith('http') ? '_blank' : undefined} rel="noreferrer" draggable={false} className="tombol mt-5">{j.tombol}</a>
              {j.catatan && <p className="mt-2 text-center text-[12.5px] text-redup">{j.catatan}</p>}
            </div>))}
        </div>
      </article>
    </Bandul>
  )
}

export default function Kontributor({ acuan, buka }: { acuan: RefObject<HTMLDialogElement | null>; buka: number }) {
  const tutup = () => acuan.current?.close()
  return (
    <dialog ref={acuan} aria-labelledby="judul-kontributor" className="dialog" onKeyDown={(e) => e.stopPropagation()} onClick={(e) => { if (e.target === e.currentTarget) { bunyi.tutup(); tutup() } }}>
      <div className="flex max-h-[inherit] flex-col">
        <div className="relative z-10 flex items-start justify-between gap-4 border-b border-garis bg-muka px-7 pt-6 pb-5 max-md:px-5">
          <div><h2 id="judul-kontributor" className="text-[27px] leading-tight font-medium tracking-[-0.03em]">Kontributor</h2>
            <p className="mt-1 max-w-[56ch] text-redup">Menemukan data yang keliru atau punya ide fitur? Hubungi salah satu dari kami.</p></div>
          <button type="button" data-bunyi="" onClick={() => { bunyi.tutup(); tutup() }} className="tombol-ikon bg-sorot" aria-label="Tutup kontributor"><X size={19} /></button>
        </div>
        <div className="panggung">{buka > 0 && <ul key={buka}>{KONTRIBUTOR.map((o, i) => <Kartu key={i} o={o} i={i} />)}<KartuAlur i={KONTRIBUTOR.length} /></ul>}
          <p className="px-6 pb-6 text-center text-[13px] text-redup">Gagasan peta kurikulum ini terinspirasi dari <a className="font-medium text-tinta underline" href="https://course.csui.dev" target="_blank" rel="noreferrer">CourseViz Fasilkom UI</a>. Desain dan kodenya dibuat sendiri.</p></div>
      </div>
    </dialog>
  )
}
