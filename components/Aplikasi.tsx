'use client'
import { ReactFlowProvider } from '@xyflow/react'
import { AnimatePresence, MotionConfig } from 'motion/react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { PRODI, telusur, type IdProdi } from '@/lib/kurikulum'
import { setMk, useKecil, useMk, useSiap, useSimpanan } from '@/lib/simpanan'
import { bunyi } from '@/lib/suara'
import Bilah from './Bilah'
import Daftar from './Daftar'
import Kepala from './Kepala'
import { Ctx, type Perintah } from './konteks'
import Panel from './Panel'
import Peta from './Peta'

export type Tampilan = 'peta' | 'daftar'

export default function Aplikasi({ id }: { id: IdProdi }) {
  const prodi = PRODI[id], siap = useSiap(), kecil = useKecil(), alamat = useMk()
  const [simpanan, setTampilan] = useSimpanan<Tampilan | null>('pk-tampilan', null)
  const tampilan: Tampilan = simpanan ?? (kecil ? 'daftar' : 'peta')
  const [cpl, setCplAsli] = useState<string | null>(null)
  const [jalurAsli, setJalur] = useState(false)
  const [rentang, setRentang] = useState<[number, number] | null>(null)
  const perintah = useRef<Perintah | null>(null)
  const mk = alamat && prodi.peta.has(alamat) ? alamat : null
  const jalur = jalurAsli && !!mk && tampilan === 'peta'

  const pilih = useCallback((k: string | null) => { if (!k) setJalur(false); setMk(k) }, [])
  const setCpl = useCallback((v: string | null) => { setCplAsli(v); if (v && new URLSearchParams(location.search).has('mk')) { setJalur(false); setMk(null) } }, [])

  /* Memilih mata kuliah memainkan nada semester dari awal jalur sampai mata kuliah itu. */
  const mkLama = useRef(mk)
  useEffect(() => {
    if (mkLama.current === mk) return
    mkLama.current = mk
    if (mk) bunyi.jalur([...telusur(prodi, mk, 'dari')].map((k) => prodi.peta.get(k)!.semester), prodi.peta.get(mk)!.semester)
    else bunyi.tutup()
  }, [mk, prodi])

  useEffect(() => {
    const f = (e: KeyboardEvent) => { if (e.key === 'Escape' && !e.defaultPrevented) { if (mk) pilih(null); else setCplAsli(null) } }
    addEventListener('keydown', f)
    return () => removeEventListener('keydown', f)
  }, [mk, pilih])

  const nilai = useMemo(() => ({ prodi, mk, pilih, cpl, setCpl, jalur, setJalur, rentang, setRentang, perintah }), [prodi, mk, pilih, cpl, setCpl, jalur, rentang])
  return (
    <Ctx value={nilai}>
      <MotionConfig reducedMotion="user" transition={{ type: 'spring', bounce: 0, duration: 0.4 }}>
        <div className="flex h-dvh flex-col overflow-hidden">
          <Kepala aktif={id} pilih={pilih} />
          <Bilah tampilan={tampilan} setTampilan={setTampilan} />
          <main className="relative min-h-0 flex-1">
            {siap && (tampilan === 'peta' ? <ReactFlowProvider><Peta /></ReactFlowProvider> : <Daftar />)}
          </main>
          <AnimatePresence>{siap && mk && <Panel key="panel" kode={mk} tampilan={tampilan} />}</AnimatePresence>
        </div>
      </MotionConfig>
    </Ctx>
  )
}
