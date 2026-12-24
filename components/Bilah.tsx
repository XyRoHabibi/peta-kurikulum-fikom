'use client'
import { Check, LayoutList, Map as IkonPeta } from 'lucide-react'
import { motion } from 'motion/react'
import { jumlahSks, mkCpl, SEMESTER } from '@/lib/kurikulum'
import { useLulus } from '@/lib/simpanan'
import type { Tampilan } from './Aplikasi'
import { useApp } from './konteks'
import Menu from './Menu'

const LB = 32 // lebar satu tombol semester

export default function Bilah({ tampilan, setTampilan }: { tampilan: Tampilan; setTampilan: (t: Tampilan) => void }) {
  const { prodi, rentang, perintah, cpl, setCpl } = useApp()
  const [lulus] = useLulus()
  const wajib = prodi.mk.filter((c) => c.wajib), total = jumlahSks(wajib), dapat = jumlahSks(wajib.filter((c) => lulus.includes(c.kode)))
  const aktif = prodi.cpl.find((c) => c.id === cpl)
  return (
    <div className="relative z-30 flex h-12 shrink-0 items-center gap-3 border-b border-garis bg-kanvas px-6 max-md:gap-2 max-md:overflow-x-auto max-md:px-3 max-md:[scrollbar-width:none]">
      <div role="group" aria-label="Tampilan" className="alih">
        {([['peta', 'Peta', IkonPeta], ['daftar', 'Daftar', LayoutList]] as const).map(([v, t, Ikon]) => (
          <button key={v} type="button" aria-pressed={tampilan === v} onClick={() => setTampilan(v)}>
            {tampilan === v && <motion.span layoutId="alih" className="alih-tanda" />}
            <Ikon size={17} aria-hidden /><span>{t}</span>
          </button>
        ))}
      </div>
      <span className="ml-2 text-sm text-redup max-lg:hidden">Semester</span>
      <div role="group" aria-label="Lompat ke semester" className="relative flex shrink-0 rounded-full bg-relung p-0.75">
        {rentang && <motion.span aria-hidden className="absolute inset-y-0.75 rounded-full bg-muka shadow-kecil" initial={false} animate={{ left: 3 + (rentang[0] - 1) * LB, width: (rentang[1] - rentang[0] + 1) * LB }} />}
        {SEMESTER.map((n) => {
          const a = wajib.filter((c) => c.semester === n), ini = !!rentang && n >= rentang[0] && n <= rentang[1]
          return <button key={n} type="button" data-semester={n} style={{ width: LB }} aria-pressed={ini} aria-label={`Semester ${n}: ${a.length} mata kuliah wajib, ${jumlahSks(a)} SKS`} onClick={() => perintah.current?.keSemester(n)}
            className={`relative h-8 rounded-full text-[13.5px] font-medium tabular-nums transition-colors ${ini ? 'text-tinta' : 'text-redup hover:text-tinta'}`}>{n}</button>
        })}
      </div>
      <button type="button" className="kapsul" onClick={() => perintah.current?.kePilihan()}>Pilihan</button>
      <Menu className={`kapsul ${aktif ? 'kapsul-aktif' : ''}`} lebar="w-100" label={aktif ? aktif.t : 'Capaian'}>
        {(tutup) => <>
          <p className="px-3 pt-1 pb-2 text-[13px] text-redup">Sorot mata kuliah yang mendukung satu capaian pembelajaran lulusan.</p>
          {prodi.cpl.map((c, i) => (
            <button key={c.id} type="button" aria-pressed={cpl === c.id} data-cpl={c.id} className="butir" onClick={() => { setCpl(cpl === c.id ? null : c.id); tutup() }}>
              <span className="flex gap-3"><span className="w-5 text-right text-redup tabular-nums">{i + 1}</span><span className="font-medium">{c.t}</span></span>
              {cpl === c.id ? <Check size={18} className="text-kawat" aria-hidden /> : c.m.length > 0 && <span className="text-[13px] text-redup tabular-nums">{mkCpl(c).size} MK</span>}
            </button>
          ))}
        </>}
      </Menu>
      <div className="ml-auto flex items-center gap-2.5 text-sm max-md:hidden" id="maju">
        <span className="whitespace-nowrap text-redup"><b className="font-semibold text-tinta tabular-nums">{dapat}</b> / {total} SKS wajib<span className="max-xl:hidden"> lulus</span></span>
        <svg viewBox="0 0 24 24" className="size-6 -rotate-90" aria-hidden>
          <circle cx="12" cy="12" r="9.5" className="fill-none stroke-relung" strokeWidth="4" />
          <motion.circle cx="12" cy="12" r="9.5" className="fill-none stroke-emas" strokeWidth="4" initial={false} animate={{ pathLength: dapat / total, opacity: dapat ? 1 : 0 }} />
        </svg>
      </div>
    </div>
  )
}
