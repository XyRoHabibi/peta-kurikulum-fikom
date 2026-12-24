'use client'
import { ArrowRight, Check, X } from 'lucide-react'
import { useCallback, useEffect, useRef } from 'react'
import { jumlahSks, mkCpl, RUMPUN, SEMESTER, SEMESTER_PILIHAN, telusur, type Mk } from '@/lib/kurikulum'
import { useKecil, useLulus } from '@/lib/simpanan'
import { useApp } from './konteks'
import Pip from './Pip'

export default function Daftar() {
  const { prodi, mk, pilih, cpl, setCpl, setRentang, perintah } = useApp()
  const [lulus] = useLulus(), kecil = useKecil(), wadah = useRef<HTMLDivElement>(null)
  const wajib = prodi.mk.filter((c) => c.wajib), pilihan = prodi.mk.filter((c) => !c.wajib), info = prodi.cpl.find((c) => c.id === cpl)
  const terang = mk ? new Set([mk, ...telusur(prodi, mk, 'dari'), ...telusur(prodi, mk, 'ke')]) : info?.m.length ? mkCpl(info) : null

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

  const tiket = (c: Mk) => {
    const taut = (label: string, a: string[]) => a.length > 0 && <div className="flex flex-wrap items-center gap-1.5"><span className="text-redup">{label}</span>{a.slice(0, 3).map((k) => <button key={k} type="button" data-bunyi="" className="taut" onClick={(e) => { e.stopPropagation(); pilih(k) }}>{prodi.peta.get(k)!.nama}</button>)}{a.length > 3 && <span className="font-medium text-redup">+{a.length - 3} lainnya</span>}</div>
    return (
      <li key={c.kode} className={`tiket ${c.wajib ? '' : 'tiket-pilihan'}`} data-aktif={c.kode === mk} data-redup={!!terang && !terang.has(c.kode)} onClick={() => pilih(c.kode === mk ? null : c.kode)}>
        <div className="flex-1 px-5 pt-4 pb-4">
          <div className="flex justify-between text-[13px]"><span className="text-redup tabular-nums">{c.kode}</span><span className="flex items-center gap-2 font-semibold"><Pip n={c.sks} />{c.sks} SKS</span></div>
          <button type="button" data-kode={c.kode} className="mt-2 text-left text-[21px] leading-[1.25] font-medium tracking-[-0.02em] text-balance">{c.nama}</button>
          <p className="mt-0.5 text-[13px] text-redup">{RUMPUN[c.rumpun]}{lulus.includes(c.kode) && <span className="ml-2 inline-flex items-center gap-1 font-semibold text-kawat"><Check size={14} strokeWidth={3} aria-hidden />Lulus</span>}</p>
        </div>
        <div className="sobek grid gap-2 px-5 pt-3.5 pb-4.5 text-[13px]">{taut('Setelah', c.dari)}{taut('Menuju', c.ke)}{!c.dari.length && !c.ke.length && <span className="text-redup">Berdiri sendiri, tanpa saran urutan</span>}</div>
      </li>)
  }
  return (
    <div ref={wadah} onScroll={intip} className="absolute inset-0 overflow-auto">
      <div className="mx-auto max-w-290 px-6 pt-10 pb-28 max-md:px-4 max-md:pt-7">
        <h1 className="text-[52px] leading-[1.05] font-medium tracking-[-0.04em] max-md:text-[36px]">{prodi.nama}</h1>
        <p className="mt-4 max-w-[58ch] text-[17px] leading-relaxed text-redup">{wajib.length} mata kuliah wajib ({jumlahSks(wajib)} SKS) dalam 8 semester, ditambah {pilihan.length} mata kuliah pilihan. Ketuk mata kuliah untuk melihat detailnya.</p>
        {info && <div className="melayang sticky top-3 z-20 mt-6 flex items-start gap-3 p-4 text-sm"><p className="flex-1 text-redup"><b className="font-semibold text-tinta">{info.t}</b><br />{info.d}</p><button type="button" className="tombol-ikon -mt-1.5" onClick={() => setCpl(null)} aria-label="Hapus sorotan capaian"><X size={18} /></button></div>}
        {SEMESTER.map((n) => { const a = wajib.filter((c) => c.semester === n); return (
          <section key={n} data-sem={n} className="scroll-mt-2 pt-12">
            <h2 className="text-[34px] leading-tight font-medium tracking-[-0.03em] max-md:text-[27px]">Semester {n}</h2>
            <p className="mt-0.5 mb-4 text-redup">{a.length ? `${a.length} mata kuliah wajib, ${jumlahSks(a)} SKS` : <button type="button" className="inline-flex items-center gap-1.5 text-kawat underline" onClick={() => perintah.current?.kePilihan()}>Hanya mata kuliah pilihan<ArrowRight size={15} aria-hidden /></button>}</p>
            <ul className="tiket-grid">{a.map(tiket)}</ul>
          </section>) })}
        <section data-sem="P" className="scroll-mt-2 pt-12">
          <h2 className="text-[34px] leading-tight font-medium tracking-[-0.03em] max-md:text-[27px]">Mata Kuliah Pilihan</h2>
          {SEMESTER_PILIHAN.map((n) => <div key={n}><h3 className="mt-5 mb-3 text-lg font-medium">Semester {n}</h3><ul className="tiket-grid">{pilihan.filter((c) => c.semester === n).map(tiket)}</ul></div>)}
        </section>
        <p className="mt-14 max-w-[75ch] text-[13px] text-redup">"Setelah" dan "Menuju" adalah saran urutan belajar yang disusun dari topik mata kuliah, bukan prasyarat resmi. Pastikan rencana studi dengan bagian akademik.</p>
      </div>
    </div>
  )
}
