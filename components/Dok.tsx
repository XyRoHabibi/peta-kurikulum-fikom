'use client'
import { LayoutList, Map as IkonPeta } from 'lucide-react'
import { motion } from 'motion/react'
import { jumlahSks, SEMESTER } from '@/lib/kurikulum'
import { useKecil, useLulus } from '@/lib/simpanan'
import type { Tampilan } from './Aplikasi'
import Stasiun from './Stasiun'
import { useApp } from './konteks'

/** Bilah bawah: tampilan, delapan stasiun semester yang cincinnya terisi sesuai SKS lulus, dan zoom. */
export default function Dok({ tampilan, setTampilan, setWadahZoom }: { tampilan: Tampilan; setTampilan: (t: Tampilan) => void; setWadahZoom: (e: HTMLElement | null) => void }) {
  const { prodi, mk, rentang, perintah } = useApp()
  const [lulus] = useLulus(), kecil = useKecil()
  const wajib = prodi.mk.filter((c) => c.wajib), dapat = (a: typeof wajib) => jumlahSks(a.filter((c) => lulus.includes(c.kode)))
  return (
    <div className="dok" data-panel={!!mk && !kecil}>
      <div role="group" aria-label="Tampilan" className="alih">
        {([['peta', 'Peta', IkonPeta], ['daftar', 'Daftar', LayoutList]] as const).map(([v, t, Ikon]) => (
          <button key={v} type="button" aria-pressed={tampilan === v} aria-label={t} onClick={() => setTampilan(v)}>
            {tampilan === v && <motion.span layoutId="alih" className="alih-tanda" />}<Ikon size={18} aria-hidden /><span className="max-xl:hidden">{t}</span>
          </button>
        ))}
      </div>
      <div role="group" aria-label="Lompat ke semester" className="flex min-w-0 flex-1 items-center">
        {SEMESTER.map((n) => {
          const a = wajib.filter((c) => c.semester === n), total = jumlahSks(a), ini = !!rentang && n >= rentang[0] && n <= rentang[1]
          return <button key={n} type="button" data-semester={n} aria-pressed={ini} aria-label={`Semester ${n}: ${a.length} mata kuliah wajib, ${total} SKS`} title={`Semester ${n}, lulus ${dapat(a)} dari ${total} SKS`} onClick={() => perintah.current?.keSemester(n)} className="dok-stasiun"><Stasiun isi={total ? dapat(a) / total : 0}>{n}</Stasiun></button>
        })}
        <button type="button" aria-label="Mata kuliah pilihan" title="Mata kuliah pilihan" onClick={() => perintah.current?.kePilihan()} className="dok-stasiun dok-pilihan"><Stasiun>P</Stasiun></button>
      </div>
      <p id="maju" className="px-2 text-[13px] whitespace-nowrap text-redup max-md:hidden"><b className="text-[15px] font-semibold text-tinta tabular-nums">{dapat(wajib)}</b> / {jumlahSks(wajib)} SKS</p>
      <div ref={setWadahZoom} className="contents" />
    </div>
  )
}
