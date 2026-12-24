'use client'
import { Check, Route, X } from 'lucide-react'
import { motion, useDragControls } from 'motion/react'
import { useEffect, useRef, type CSSProperties } from 'react'
import { RUMPUN, SEMESTER, telusur } from '@/lib/kurikulum'
import { useKecil, useLulus } from '@/lib/simpanan'
import { bunyi } from '@/lib/suara'
import type { Tampilan } from './Aplikasi'
import { useApp } from './konteks'
import Pip from './Pip'

export default function Panel({ kode, tampilan }: { kode: string; tampilan: Tampilan }) {
  const { prodi, pilih, setCpl, jalur, setJalur } = useApp()
  const [lulus, setLulus] = useLulus(), kecil = useKecil(), seret = useDragControls()
  const c = prodi.peta.get(kode)!, sudah = lulus.includes(kode), badan = useRef<HTMLDivElement>(null), judul = useRef<HTMLHeadingElement>(null)
  const hulu = [...telusur(prodi, kode, 'dari')].map((k) => prodi.peta.get(k)!), hilir = [...telusur(prodi, kode, 'ke')].map((k) => prodi.peta.get(k)!)
  const capaian = prodi.cpl.map((x) => ({ x, m: x.m.filter((m) => m.k.includes(kode)) })).filter((v) => v.m.length)
  const maks = Math.max(1, ...SEMESTER.map((n) => [...hulu, ...hilir].filter((x) => x.semester === n).length))
  useEffect(() => { badan.current?.scrollTo(0, 0) }, [kode])
  const tutup = () => { pilih(null); document.querySelector<HTMLElement>(`[data-kode="${kode}"]`)?.focus({ preventScroll: true }) }

  const deret = (a: string[]) => a.length ? (
    <ul className="-mx-2 mt-1.5">
      {a.map((k) => { const m = prodi.peta.get(k)!; return (
        <li key={k}><button type="button" data-buka={k} onClick={() => { pilih(k); judul.current?.focus({ preventScroll: true }) }} className="group grid w-full grid-cols-[38px_1fr_auto] items-center gap-3 rounded-lg p-2 text-left hover:bg-sorot">
          <span className={`lencana size-9.5 text-[15px] ${m.wajib ? `s${m.semester}` : 'sp'} transition-transform group-hover:-rotate-5`}>{m.wajib ? m.semester : 'P'}</span>
          <span className="leading-snug font-medium">{m.nama}</span><span className="text-[13px] whitespace-nowrap text-redup">{m.sks} SKS</span></button></li>) })}
    </ul>) : <p className="mt-1 text-sm text-redup">Tidak ada.</p>

  return (
    <motion.aside id="detail" aria-label="Detail mata kuliah" drag={kecil ? 'y' : false} dragControls={seret} dragListener={false} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.7 }} onDragEnd={(_, i) => { if (i.offset.y > 110 || i.velocity.y > 600) tutup() }}
      initial={kecil ? { y: '100%' } : { x: 60, opacity: 0 }} animate={{ x: 0, y: 0, opacity: 1 }} exit={kecil ? { y: '100%' } : { x: 60, opacity: 0 }}
      className="melayang fixed top-18 right-3 bottom-3 z-40 flex w-110 flex-col max-md:inset-x-0 max-md:top-auto max-md:bottom-0 max-md:h-[62dvh] max-md:w-auto max-md:rounded-b-none">
      {kecil && <div className="absolute inset-x-0 top-0 z-10 grid h-6 touch-none place-items-center" onPointerDown={(e) => seret.start(e)}><i className="h-1 w-10 rounded-full bg-garis" /></div>}
      <div className="relative border-b border-garis p-6 pb-5 max-md:px-5">
        <p className="text-sm text-redup tabular-nums">{c.kode}</p>
        <h2 ref={judul} tabIndex={-1} className="mt-1 mr-12 text-[27px] leading-[1.15] font-medium tracking-[-0.03em] text-balance outline-none">{c.nama}</h2>
        <dl className="mt-4 flex gap-8 text-[15px] [&_dd]:font-semibold [&_dt]:text-[13px] [&_dt]:text-redup">
          <div><dt>Semester</dt><dd>{c.semester}</dd></div><div><dt>Beban</dt><dd className="flex items-center gap-2">{c.sks} SKS <Pip n={c.sks} /></dd></div><div><dt>Jenis</dt><dd>{c.wajib ? 'Wajib' : 'Pilihan'}</dd></div>
        </dl>
        <div className="mt-5 flex gap-2 [&>*]:flex-1">
          <button type="button" id="tandai" data-bunyi="" className={sudah ? 'tombol-garis' : 'tombol'} onClick={() => { if (sudah) bunyi.batal(); else bunyi.lulus(); setLulus(sudah ? lulus.filter((k) => k !== kode) : [...lulus, kode]) }}>{sudah ? 'Batalkan lulus' : <><Check size={17} aria-hidden />Tandai lulus</>}</button>
          {tampilan === 'peta' && hulu.length + hilir.length > 0 && <button type="button" id="jalur" data-bunyi="" aria-pressed={jalur} className="tombol-garis" onClick={() => { if (jalur) bunyi.tutup(); else bunyi.jalur([...hulu, ...hilir].map((x) => x.semester), c.semester); setJalur(!jalur) }}><Route size={17} aria-hidden />{jalur ? 'Tampilkan semua' : 'Lihat jalur'}</button>}
        </div>
        <button type="button" className="tombol-ikon absolute top-4 right-4 bg-sorot" data-bunyi="" onClick={tutup} aria-label="Tutup detail"><X size={19} /></button>
      </div>
      <div ref={badan} className="grid flex-1 content-start gap-7 overflow-auto overscroll-contain p-6 max-md:px-5">
        {c.deskripsi && <p className="leading-relaxed">{c.deskripsi}</p>}
        <section>
          <h3 className="font-semibold">Jalur belajar</h3>
          <p className="text-sm text-redup">{hulu.length || hilir.length ? `${hulu.length} mata kuliah menuju ke sini, ${hilir.length} setelahnya` : 'Berdiri sendiri, tanpa saran urutan'}</p>
          <div className="mt-3 grid grid-cols-8" aria-hidden>
            {SEMESTER.map((n) => {
              const a = hulu.filter((x) => x.semester === n).length, b = hilir.filter((x) => x.semester === n).length
              return <div key={n} className="flex flex-col justify-end">
                <div className="flex h-9 flex-col justify-end px-1.5 pb-1.5"><motion.i className={`block origin-bottom rounded-[3px] ${a ? 'bg-kawat' : 'bg-emas'}`} initial={false} animate={{ height: ((a || b) / maks) * 28 }} /></div>
                <span className={`strip s${n} ${n === c.semester ? 'strip-ini' : ''}`}>{n}</span></div>
            })}
          </div>
        </section>
        <section><h3 className="font-semibold">{c.resmi ? 'Prasyarat' : 'Sebaiknya setelah'}</h3>{!c.resmi && <p className="text-sm text-redup">Saran dari topiknya, bukan prasyarat resmi</p>}{deret(c.dari)}</section>
        <section><h3 className="font-semibold">Berguna untuk</h3>{deret(c.ke)}</section>
        <section><h3 className="font-semibold">Capaian yang didukung</h3>
          {capaian.length ? <ul className="mt-2 grid gap-4">{capaian.map(({ x, m }) => <li key={x.id}><button type="button" data-cpl-tautan={x.id} className="text-left font-medium text-kawat hover:underline" onClick={() => setCpl(x.id)}>{x.t}</button>{m.map((v) => <p key={v.id} className="mt-0.5 text-sm text-redup">{v.d}</p>)}</li>)}</ul>
            : <p className="mt-1 text-sm text-redup">Belum ada capaian yang dipetakan ke mata kuliah ini di sumber data.</p>}
        </section>
        <section style={{ '--x': 0 } as CSSProperties}><h3 className="font-semibold">Rumpun</h3><p className="text-sm text-redup">{RUMPUN[c.rumpun]}. Pengelompokan ini disusun untuk peta, bukan ketetapan resmi.</p></section>
      </div>
    </motion.aside>
  )
}
