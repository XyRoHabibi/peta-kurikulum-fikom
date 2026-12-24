'use client'
import { Check } from 'lucide-react'
import { mkCpl, RUMPUN, RUMPUN_PENDEK, type Rumpun } from '@/lib/kurikulum'
import { useApp } from './konteks'
import Menu from './Menu'

/** Baris di bawah kepala: penyorot capaian dan rumpun ilmu. */
export default function Sorot() {
  const { prodi, cpl, setCpl, rumpun, setRumpun } = useApp()
  const aktif = prodi.cpl.find((c) => c.id === cpl)
  return (
    <div className="relative z-30 flex h-11 shrink-0 items-start gap-2 bg-kanvas px-6 max-md:px-3" id="sorot">
      <Menu className={`kapsul ${aktif ? 'kapsul-aktif' : ''}`} lebar="w-100" label={aktif ? aktif.t : 'Capaian'}>
        {(tutup) => <>
          <p className="px-3 pt-1 pb-2 text-[13px] text-redup">Sorot mata kuliah yang mendukung satu capaian pembelajaran lulusan.</p>
          {prodi.cpl.map((c, i) => (
            <button key={c.id} type="button" aria-pressed={cpl === c.id} data-cpl={c.id} className="butir" onClick={() => { setCpl(cpl === c.id ? null : c.id); tutup() }}>
              <span className="flex gap-3"><span className="w-5 text-right text-redup tabular-nums">{i + 1}</span><span className="font-medium">{c.t}</span></span>
              {cpl === c.id ? <Check size={18} className="text-nyala" aria-hidden /> : <span className="text-[13px] text-redup tabular-nums">{mkCpl(c).size} MK</span>}
            </button>
          ))}
        </>}
      </Menu>
      <div role="group" aria-label="Sorot rumpun ilmu" className="flex min-w-0 flex-1 gap-0.5 overflow-x-auto [scrollbar-width:none]">
        {(Object.keys(RUMPUN) as Rumpun[]).map((r) => (
          <button key={r} type="button" aria-pressed={rumpun === r} data-rumpun={r} title={RUMPUN[r]} onClick={() => setRumpun(rumpun === r ? null : r)} className="rumpun">
            {RUMPUN_PENDEK[r]}
          </button>
        ))}
      </div>
      <Menu className="tombol-polos h-9! text-[13.5px]" lebar="w-88" kanan label={<><span className="max-md:sr-only">Cara baca</span><span className="md:hidden" aria-hidden>?</span></>}>
        {() => (
          <div className="grid gap-3.5 p-3 text-[13.5px] text-redup">
            <p><b className="font-semibold text-tinta">Warna kartu</b> makin pekat dari semester 1 sampai 8.</p>
            <p><b className="font-semibold text-tinta">Nama rumpun</b> di baris atas bisa diklik untuk menyorot mata kuliahnya. Kartu bergaris putus-putus adalah mata kuliah pilihan.</p>
            <p><b className="font-semibold text-tinta">Angka di lingkaran</b> adalah SKS. Lingkaran menjadi kuning bercentang setelah mata kuliah ditandai lulus.</p>
            <div className="grid gap-1.5"><b className="font-semibold text-tinta">Saat mata kuliah dipilih</b><p className="flex items-center gap-2.5"><i className="h-1 w-7 bg-kawat" />Sebaiknya dipelajari dulu</p><p className="flex items-center gap-2.5"><i className="batang-hilir h-1.5 w-7" />Berguna untuk setelahnya</p></div>
            <p>Garis adalah saran urutan belajar yang disusun dari topik mata kuliah, <b className="font-semibold text-tinta">bukan prasyarat resmi</b>. Rumpun juga pengelompokan untuk situs ini.</p>
            <p>Sumber: Curriculum App Fikom UMI, untuk TI dan SI. Pastikan rencana studi dengan bagian akademik.</p>
          </div>
        )}
      </Menu>
    </div>
  )
}
