'use client'
import { MotionConfig, motion } from 'motion/react'
import Link from 'next/link'
import { jumlahSks, PRODI, RUMPUN, type IdProdi, type Mk, type Rumpun } from '@/lib/kurikulum'

const { ti, si } = PRODI
const sks = (id: IdProdi, r?: Rumpun) => jumlahSks(PRODI[id].mk.filter((c) => c.wajib && (!r || c.rumpun === r)))
const nama = (c: Mk) => c.nama.toLowerCase(), diTi = new Set(ti.mk.map(nama)), diSi = new Set(si.mk.map(nama))
const baris = (Object.keys(RUMPUN) as Rumpun[]).map((r) => ({ r, a: sks('ti', r), b: sks('si', r) })).sort((x, y) => (y.a - y.b) - (x.a - x.b))
const maks = Math.max(...baris.flatMap((x) => [x.a, x.b]))

export default function Banding() {
  const batang = (n: number, kiri: boolean) => (
    <div className={`flex items-center gap-3 ${kiri ? 'flex-row-reverse' : ''}`}>
      <motion.i className={`h-9 rounded-md max-md:h-6 ${kiri ? 'bg-[var(--s6)] dark:bg-[var(--s8)]' : 'bg-emas'}`} initial={{ width: 0 }} animate={{ width: `${(n / maks) * 80}%` }} transition={{ type: 'spring', bounce: 0, duration: 0.9 }} />
      <span className="font-medium tabular-nums">{n}</span>
    </div>)
  const kolom = (judul: string, id: IdProdi, a: Mk[]) => (
    <div><h3 className="mb-2 text-lg font-medium">{judul} <span className="text-redup tabular-nums">{a.length}</span></h3>
      <ul>{a.map((c) => <li key={c.kode} className="border-t border-garis"><Link href={`/${id}?mk=${c.kode}`} className="flex justify-between gap-4 py-2.5 hover:text-kawat"><span>{c.nama}</span><span className="text-[13px] whitespace-nowrap text-redup">{c.wajib ? `Semester ${c.semester}` : 'Pilihan'}</span></Link></li>)}</ul></div>)
  return (
    <MotionConfig reducedMotion="user">
      <main className="flex-1 overflow-auto">
        <div className="mx-auto max-w-290 px-6 pt-14 pb-24 max-md:px-4 max-md:pt-8">
          <h1 className="max-w-[17ch] text-[60px] leading-[1.02] font-medium tracking-[-0.035em] text-balance max-md:text-[38px]">Teknik Informatika atau Sistem Informasi?</h1>
          <p className="mt-5 max-w-[58ch] text-[17px] leading-relaxed text-redup">SKS wajibnya hampir sama, {sks('ti')} dan {sks('si')}. Yang berbeda adalah ke mana SKS itu diarahkan.</p>
          <section className="pt-14">
            <div className="mb-3 grid grid-cols-[1fr_230px_1fr] text-lg font-medium max-md:grid-cols-2"><span className="text-right max-md:text-left">Teknik Informatika</span><span className="max-md:hidden" /><span className="max-md:text-right">Sistem Informasi</span></div>
            {baris.map(({ r, a, b }) => (
              <div key={r} className="grid grid-cols-[1fr_230px_1fr] items-center border-t border-garis py-3 max-md:grid-cols-2 max-md:gap-x-2">
                {batang(a, true)}<h2 className="px-4 text-center leading-snug font-medium max-md:col-span-2 max-md:row-start-1 max-md:pb-1.5">{RUMPUN[r]}</h2>{batang(b, false)}
              </div>))}
            <p className="mt-3 text-[13px] text-redup">SKS wajib per rumpun. Pengelompokan rumpun disusun untuk situs ini, bukan ketetapan resmi.</p>
          </section>
          <section className="pt-16">
            <h2 className="text-[34px] leading-tight font-medium tracking-[-0.03em] max-md:text-[27px]">Yang sama dan yang khas</h2>
            <p className="mt-1 mb-7 text-redup">Dibandingkan dari nama mata kuliah yang persis sama.</p>
            <div className="grid grid-cols-3 gap-10 max-lg:grid-cols-1">
              {kolom('Ada di keduanya', 'ti', ti.mk.filter((c) => diSi.has(nama(c))))}{kolom('Hanya di TI', 'ti', ti.mk.filter((c) => !diSi.has(nama(c))))}{kolom('Hanya di SI', 'si', si.mk.filter((c) => !diTi.has(nama(c))))}
            </div>
          </section>
        </div>
      </main>
    </MotionConfig>
  )
}
