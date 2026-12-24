'use client'
import { ArrowRight, Check, X } from 'lucide-react'
import { useCallback, useEffect, useRef } from 'react'
import { jumlahSks, mkCpl, RUMPUN, SEMESTER, SEMESTER_PILIHAN, telusur, type Mk } from '@/lib/kurikulum'
import { useKecil, useLulus } from '@/lib/simpanan'
import { useApp } from './konteks'
import Stasiun from './Stasiun'

export default function Daftar() {
  const { prodi, mk, pilih, cpl, setCpl, rumpun, setRentang, perintah } = useApp()
  const [lulus] = useLulus(), kecil = useKecil(), wadah = useRef<HTMLDivElement>(null)
  const wajib = prodi.mk.filter((c) => c.wajib), pilihan = prodi.mk.filter((c) => !c.wajib), info = prodi.cpl.find((c) => c.id === cpl)
  const terang = mk ? new Set([mk, ...telusur(prodi, mk, 'dari'), ...telusur(prodi, mk, 'ke')]) : rumpun ? new Set(prodi.mk.filter((c) => c.rumpun === rumpun).map((c) => c.kode)) : info?.m.length ? mkCpl(info) : null

  const intip = useCallback(() => {
    const el = wadah.current
    if (!el) return
    const batas = el.getBoundingClientRect().top + 130
    let kini = '1'
    for (const s of el.querySelectorAll<HTMLElement>('[data-sem]')) if (s.getBoundingClientRect().top < batas) kini = s.dataset.sem!
    setRentang(kini === 'P' ? null : [+kini, +kini])
  }, [setRentang])
  useEffect(() => {
    intip()
    const ke = (s: string | number) => wadah.current?.querySelector(`[data-sem="${s}"]`)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    perintah.current = { keSemester: ke, kePilihan: () => ke('P') }
    return () => { perintah.current = null }
  }, [intip, perintah])
  useEffect(() => {
    const el = wadah.current, t = mk && el?.querySelector(`[data-kode="${mk}"]`)
    if (!el || !t) return
    const r = t.getBoundingClientRect(), o = el.getBoundingClientRect(), bawah = kecil ? innerHeight * 0.38 : innerHeight
    if (r.top < o.top + 8 || r.bottom > bawah - 8) el.scrollBy({ top: r.top - o.top - 16, behavior: 'smooth' })
  }, [mk, kecil])

  const baris = (c: Mk) => {
    const taut = (label: string, a: string[]) => a.length > 0 && <span className="flex flex-wrap items-center gap-1.5"><span className="text-redup">{label}</span>{a.slice(0, 3).map((k) => <button key={k} type="button" data-bunyi="" className="taut" onClick={(e) => { e.stopPropagation(); pilih(k) }}>{prodi.peta.get(k)!.nama}</button>)}{a.length > 3 && <span className="font-medium text-redup">+{a.length - 3} lainnya</span>}</span>
    const sudah = lulus.includes(c.kode)
    return (
      <li key={c.kode} className={`baris rp r-${c.rumpun}`} data-aktif={c.kode === mk} data-redup={!!terang && !terang.has(c.kode)} onClick={() => pilih(c.kode === mk ? null : c.kode)}>
        <Stasiun className="size-11 text-[17px]" isi={sudah ? 1 : 0}>{sudah ? <Check size={19} strokeWidth={3.2} aria-label="Lulus" /> : c.sks}</Stasiun>
        <div className="min-w-0"><button type="button" data-kode={c.kode} className="text-left text-[17px] leading-snug font-medium tracking-[-0.012em]">{c.nama}</button>
          <p className="flex flex-wrap items-center gap-x-2 text-[13px] text-redup"><span className="tabular-nums">{c.kode}</span><span>{c.sks} SKS</span><span className="flex items-center gap-1.5"><i className="titik-rumpun size-3" />{RUMPUN[c.rumpun]}</span></p></div>
        <div className="baris-taut">{taut('Setelah', c.dari)}{taut('Menuju', c.ke)}</div>
      </li>)
  }
  return (
    <div ref={wadah} onScroll={intip} className="absolute inset-0 overflow-auto">
      <div className="mx-auto max-w-260 px-6 pt-8 pb-32 max-md:px-4 max-md:pt-7">
        <h1 className="text-[52px] leading-[1.05] font-medium tracking-[-0.04em] max-md:text-[36px]">{prodi.nama}</h1>
        <p className="mt-4 max-w-[58ch] text-[17px] leading-relaxed text-redup">{wajib.length} mata kuliah wajib ({jumlahSks(wajib)} SKS) dalam 8 semester, ditambah {pilihan.length} mata kuliah pilihan. Ketuk mata kuliah untuk melihat detailnya.</p>
        {info && <div className="melayang sticky top-3 z-20 mt-6 flex items-start gap-3 p-4 text-sm"><p className="flex-1 text-redup"><b className="font-semibold text-tinta">{info.t}</b><br />{info.d}</p><button type="button" className="tombol-ikon -mt-1.5" onClick={() => setCpl(null)} aria-label="Hapus sorotan capaian"><X size={18} /></button></div>}
        {SEMESTER.map((n) => { const a = wajib.filter((c) => c.semester === n); return (
          <section key={n} data-sem={n} className="scroll-mt-2 pt-12">
            <h2 className="flex items-center gap-3 text-[32px] leading-tight font-medium tracking-[-0.03em] max-md:text-[26px]"><Stasiun className="size-12 text-[20px] tracking-normal" isi={a.length ? jumlahSks(a.filter((c) => lulus.includes(c.kode))) / jumlahSks(a) : 0}>{n}</Stasiun>Semester {n}</h2>
            <p className="mt-1.5 mb-3 text-redup">{a.length ? `${a.length} mata kuliah wajib, ${jumlahSks(a)} SKS` : <button type="button" className="inline-flex items-center gap-1.5 text-kawat underline" onClick={() => perintah.current?.kePilihan()}>Hanya mata kuliah pilihan<ArrowRight size={15} aria-hidden /></button>}</p>
            <ul className="transkrip">{a.map(baris)}</ul>
          </section>) })}
        <section data-sem="P" className="scroll-mt-2 pt-12">
          <h2 className="text-[34px] leading-tight font-medium tracking-[-0.03em] max-md:text-[27px]">Mata Kuliah Pilihan</h2>
          {SEMESTER_PILIHAN.map((n) => <div key={n}><h3 className="mt-5 mb-3 text-lg font-medium">Semester {n}</h3><ul className="transkrip">{pilihan.filter((c) => c.semester === n).map(baris)}</ul></div>)}
        </section>
        <p className="mt-14 max-w-[75ch] text-[13px] text-redup">"Setelah" dan "Menuju" adalah saran urutan belajar yang disusun dari topik mata kuliah, bukan prasyarat resmi. Pastikan rencana studi dengan bagian akademik.</p>
      </div>
    </div>
  )
}
