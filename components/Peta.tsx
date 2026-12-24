'use client'
import { Background, BackgroundVariant, Position, ReactFlow, useReactFlow, type Viewport } from '@xyflow/react'
import { ChevronDown, Maximize, Minus, Plus, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { mkCpl, SEMESTER, telusur } from '@/lib/kurikulum'
import { useKecil, useLulus } from '@/lib/simpanan'
import { garis, H, LEBAR, tata, W, xSemester } from '@/lib/tataletak'
import { useApp } from './konteks'
import { GarisUrutan, JudulPeta, KartuMk, type EdgeUrutan, type NodeJudul, type NodeMk, type Status } from './simpul'

const nodeTypes = { mk: KartuMk, judul: JudulPeta }, edgeTypes = { urutan: GarisUrutan }
/* Ukuran dan titik sambung diberikan langsung. Tanpa ini React Flow mengukur ulang kartu setiap kali statusnya berubah
   (misalnya saat hover), membuang semua garis, dan animasi menggambarnya terulang. */
const UKURAN = {
  width: W, height: H, measured: { width: W, height: H },
  handles: [
    { type: 'target' as const, position: Position.Left, x: 0, y: H / 2, width: 1, height: 1 },
    { type: 'source' as const, position: Position.Right, x: W, y: H / 2, width: 1, height: 1 },
  ],
}
const DEKAT = 0.8, LEBAR_PANEL = 456, TEPI = 40

export default function Peta() {
  const { prodi, mk, pilih, cpl, setCpl, jalur, setJalur, setRentang, perintah } = useApp()
  const [lulus] = useLulus(), kecil = useKecil(), rf = useReactFlow()
  const wadah = useRef<HTMLDivElement>(null), rentangLama = useRef('')
  const [hover, setHover] = useState<string | null>(null), [zoom, setZoom] = useState(0.5), [ket, setKet] = useState(false), [gerak, setGerak] = useState(false)

  const hulu = useMemo(() => mk ? telusur(prodi, mk, 'dari') : null, [prodi, mk])
  const hilir = useMemo(() => mk ? telusur(prodi, mk, 'ke') : null, [prodi, mk])
  const saring = useMemo(() => jalur && mk ? new Set([mk, ...hulu!, ...hilir!]) : null, [jalur, mk, hulu, hilir])
  const penuh = useMemo(() => tata(prodi, null), [prodi])
  const letak = useMemo(() => saring ? tata(prodi, saring) : penuh, [prodi, saring, penuh])
  const sorotCpl = useMemo(() => { const c = prodi.cpl.find((x) => x.id === cpl); return c && c.m.length ? mkCpl(c) : null }, [prodi, cpl])
  const info = prodi.cpl.find((c) => c.id === cpl)

  /* Saat tata letak berubah, kartu meluncur dulu (transisi CSS), lalu garis digambar ulang. */
  const [letakLama, setLetakLama] = useState(letak)
  if (letak !== letakLama) { setLetakLama(letak); setGerak(true) }
  useEffect(() => { if (!gerak) return; const t = setTimeout(() => setGerak(false), 520); return () => clearTimeout(t) }, [gerak, letak])

  const nodes = useMemo(() => {
    const status = (k: string): Status => {
      if (saring && !saring.has(k)) return 'hilang'
      if (mk) return k === mk ? 'pusat' : hulu!.has(k) ? 'hulu' : hilir!.has(k) ? 'hilir' : 'redup'
      if (sorotCpl) return sorotCpl.has(k) ? 'cpl' : 'redup'
      if (hover) { const c = prodi.peta.get(hover)!; return c.dari.includes(k) ? 'hulu' : c.ke.includes(k) ? 'hilir' : 'diam' }
      return 'diam'
    }
    const a: (NodeMk | NodeJudul)[] = letak.judul.map((j) => ({ id: j.id, type: 'judul' as const, position: { x: j.x, y: j.y }, data: { judul: j, tunda: j.jenis === 'semester' ? (j.x / LEBAR) * 420 : 520 }, zIndex: 1 }))
    for (const c of prodi.mk) {
      const p = letak.posisi.get(c.kode) ?? penuh.posisi.get(c.kode)!, asal = penuh.posisi.get(c.kode)!
      a.push({ id: c.kode, type: 'mk', position: { x: p.x, y: p.y }, ...UKURAN, zIndex: c.kode === mk ? 5 : 2,
        data: { mk: c, status: status(c.kode), lulus: lulus.includes(c.kode), tunda: asal.pilihan ? 560 + asal.kolom * 30 : asal.kolom * 60 + asal.y * 0.18, sebelum: c.dari.map((d) => prodi.peta.get(d)!.nama).join(', ') } })
    }
    return a
  }, [prodi, letak, penuh, mk, hulu, hilir, saring, sorotCpl, hover, lulus])

  const edges = useMemo(() => {
    if (gerak) return []
    const a: EdgeUrutan[] = []
    for (const c of prodi.mk) c.dari.forEach((s, i) => {
      if (!letak.posisi.has(c.kode) || !letak.posisi.has(s)) return
      let status: 'diam' | 'redup' | 'hulu' | 'hilir' = 'diam'
      if (mk) {
        if (hulu!.has(s) && (hulu!.has(c.kode) || c.kode === mk)) status = 'hulu'
        else if (hilir!.has(c.kode) && (hilir!.has(s) || s === mk)) status = 'hilir'
        else status = 'redup'
      } else if (hover === c.kode) status = 'hulu'
      else if (hover === s) status = 'hilir'
      else if (sorotCpl) status = 'redup'
      const nyala = status === 'hulu' || status === 'hilir'
      if (letak.posisi.get(c.kode)!.pilihan && !nyala) return // garis ke pilihan hanya tampil saat disorot
      const g = garis(letak, s, c.kode, c.semester * 3 + Number(c.kode[5]) + i)
      a.push({ id: `${s}-${c.kode}`, source: s, target: c.kode, type: 'urutan', zIndex: nyala ? 1 : 0, data: { ...g, status, tunda: saring || letak.posisi.get(c.kode)!.pilihan ? 0 : 260 + (g.x1 / LEBAR) * 700 } })
    })
    return a
  }, [prodi, letak, gerak, mk, hulu, hilir, sorotCpl, hover, saring])

  /* ---------- Kamera ---------- */
  const ukuran = useCallback(() => {
    const r = wadah.current!.getBoundingClientRect(), panel = !!mk
    return { w: r.width - (panel && !kecil ? LEBAR_PANEL : 0), h: r.height - (panel && kecil ? innerHeight * 0.62 : 0), penuh: r }
  }, [mk, kecil])
  const awal = useCallback((): Viewport => {
    const w = wadah.current!.clientWidth, z = kecil ? 0.5 : Math.min(0.9, Math.max(0.36, (w - 2 * TEPI) / LEBAR))
    return { x: kecil ? 20 : (w - LEBAR * z) / 2, y: kecil ? 20 : 30, zoom: z }
  }, [kecil])
  const tampakkan = useCallback((kode: string) => {
    const p = letak.posisi.get(kode)
    if (!p || !wadah.current) return
    const v = rf.getViewport(), u = ukuran(), x = p.x * v.zoom + v.x, y = p.y * v.zoom + v.y, w = W * v.zoom, h = H * v.zoom
    let dx = 0, dy = 0
    if (x < 24) dx = TEPI - x; else if (x + w > u.w - 24) dx = u.w - TEPI - w - x
    if (y < 24) dy = 70 - y; else if (y + h > u.h - 24) dy = Math.max(24, u.h / 2 - h / 2) - y
    if (dx || dy) rf.setViewport({ x: v.x + dx, y: v.y + dy, zoom: v.zoom }, { duration: 450 })
  }, [letak, rf, ukuran])

  const pantau = useCallback((v: Viewport) => {
    setZoom(v.zoom)
    const w = ukuran().w, a = SEMESTER.filter((n) => { const x = (xSemester(n) + W / 2) * v.zoom + v.x; return x > 0 && x < w })
    const r: [number, number] | null = saring || !a.length || -v.y > (penuh.lajur - 160) * v.zoom ? null : [a[0], a[a.length - 1]]
    if (String(r) !== rentangLama.current) { rentangLama.current = String(r); setRentang(r) }
  }, [ukuran, saring, penuh, setRentang])

  useEffect(() => { pantau(rf.getViewport()) }, [pantau, rf])
  useEffect(() => {
    if (!mk) return
    if (jalur) {
      const u = ukuran(), kolom = Math.max(...[...letak.posisi.values()].map((p) => p.x)) + W, z = Math.min(0.8, Math.max(kecil ? 0.34 : 0.3, Math.min((u.w - 110) / kolom, (u.h - 120) / letak.tinggi)))
      rf.setViewport({ x: Math.max(62, (u.w - kolom * z) / 2), y: Math.max(36, (u.h - 60 - letak.tinggi * z) / 2.6), zoom: z }, { duration: 600 })
    } else tampakkan(mk)
  }, [mk, jalur, letak, rf, tampakkan, ukuran, kecil])
  const jalurLama = useRef(jalur)
  useEffect(() => { if (jalurLama.current && !jalur && !mk) rf.setViewport(awal(), { duration: 600 }); jalurLama.current = jalur }, [jalur, mk, rf, awal])

  useEffect(() => {
    perintah.current = {
      keSemester(n) { setJalur(false); const u = ukuran(), z = Math.max(rf.getZoom(), 0.92); rf.setViewport({ x: u.w / 2 - (xSemester(n) + W / 2) * z, y: 30, zoom: z }, { duration: 650 }) },
      kePilihan() { setJalur(false); const v = kecil ? { ...rf.getViewport(), x: 20 } : awal(); rf.setViewport({ ...v, y: -(penuh.lajur - 150) * v.zoom }, { duration: 650 }) },
    }
    return () => { perintah.current = null }
  }, [perintah, rf, ukuran, awal, penuh, kecil, setJalur])

  const semua = () => { const r = wadah.current!, z = Math.min((r.clientWidth - 80) / LEBAR, (r.clientHeight - 110) / letak.tinggi); rf.setViewport({ x: (r.clientWidth - LEBAR * z) / 2, y: 24, zoom: z }, { duration: 600 }) }
  const senter = (e: PointerEvent<HTMLDivElement>) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`); e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`) }
  const panelBuka = !!mk && !kecil

  return (
    <div ref={wadah} className="peta absolute inset-0" data-dekat={zoom >= DEKAT} onPointerMove={senter}
      onClick={(e) => { const t = (e.target as HTMLElement).closest<HTMLElement>('[data-kode],[data-ke-pilihan]'); if (t?.dataset.kode) pilih(t.dataset.kode === mk ? null : t.dataset.kode); else if (t) perintah.current?.kePilihan() }}
      onPointerOver={(e) => { if (e.pointerType === 'mouse') setHover((e.target as HTMLElement).closest<HTMLElement>('[data-kode]')?.dataset.kode ?? null) }} onPointerLeave={() => setHover(null)}
      onFocus={(e) => { const t = e.target as HTMLElement; if (t.dataset.kode && t.matches(':focus-visible')) tampakkan(t.dataset.kode) }}>
      <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} edgeTypes={edgeTypes} nodesDraggable={false} nodesConnectable={false} nodesFocusable={false} edgesFocusable={false} elementsSelectable={false}
        zoomOnScroll zoomOnDoubleClick={false} minZoom={0.08} maxZoom={1.6}
        onInit={() => { rf.setViewport(awal()); if (mk) tampakkan(mk) }} onMove={(_, v) => pantau(v)} onPaneClick={() => { if (mk) pilih(null) }}>
        <Background id="titik" variant={BackgroundVariant.Dots} gap={28} size={2} className="titik" />
        <Background id="senter" variant={BackgroundVariant.Dots} gap={28} size={2.6} className="senter" />
      </ReactFlow>

      <AnimatePresence>
        {info && !mk && (
          <motion.div key={info.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="melayang absolute bottom-5 left-5 z-10 flex max-w-140 items-start gap-3 p-4 pr-3 max-md:right-17 max-md:bottom-20 max-md:left-3">
            <p className="text-sm text-redup"><b className="font-semibold text-tinta">{info.t}</b> <span className="tabular-nums">({info.id})</span><br />{info.d}</p>
            <button type="button" className="tombol-ikon -mt-1.5" onClick={() => setCpl(null)} aria-label="Hapus sorotan capaian"><X size={18} /></button>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div className="absolute right-5 bottom-5 z-10 flex items-end gap-2 max-md:right-3 max-md:bottom-20" initial={false} animate={{ x: panelBuka ? -LEBAR_PANEL + 12 : 0 }}>
        <div className="melayang relative max-md:hidden">
          <AnimatePresence>
            {ket && (
              <motion.div initial={{ opacity: 0, y: 10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.98 }} transition={{ duration: 0.2 }} className="melayang absolute right-0 bottom-[calc(100%+8px)] grid w-80 origin-bottom-right gap-4 p-5 text-[13px] text-redup">
                <div><p className="mb-1.5 text-sm font-semibold text-tinta">Warna kartu</p><div className="flex overflow-hidden rounded-[5px] ring-1 ring-garis">{SEMESTER.map((n) => <i key={n} className={`s${n} h-3.5 flex-1 bg-(--b)`} />)}</div><p className="mt-1.5">Makin akhir semesternya, makin pekat. Tepi putus-putus berarti mata kuliah pilihan.</p></div>
                <div><p className="mb-1.5 text-sm font-semibold text-tinta">Saat mata kuliah dipilih</p><p className="flex items-center gap-2.5"><i className="h-0.75 w-7 rounded-full bg-kawat" />Sebaiknya dipelajari dulu</p><p className="flex items-center gap-2.5"><i className="h-0.75 w-7 rounded-full bg-emas" />Berguna untuk setelahnya</p></div>
                <p>Garis adalah saran urutan belajar yang disusun dari topik mata kuliah, <b className="font-semibold text-tinta">bukan prasyarat resmi</b>.</p>
                <p>Sumber: Curriculum App Fikom UMI, untuk TI dan SI. Pastikan rencana studi dengan bagian akademik.</p>
              </motion.div>
            )}
          </AnimatePresence>
          <button type="button" aria-expanded={ket} onClick={() => setKet(!ket)} className="flex h-10.5 items-center gap-2 px-4 text-sm font-medium">Keterangan<ChevronDown size={16} className={`opacity-60 transition-transform ${ket ? '' : 'rotate-180'}`} aria-hidden /></button>
        </div>
        <div role="group" aria-label="Zoom" className="melayang flex overflow-hidden max-md:flex-col">
          <button type="button" className="alat" onClick={() => rf.zoomOut({ duration: 250 })} aria-label="Perkecil"><Minus size={18} /></button>
          <button type="button" className="alat w-13 text-[13px] font-medium tabular-nums" onClick={() => rf.setViewport(awal(), { duration: 600 })} aria-label={`Zoom ${Math.round(zoom * 100)} persen. Kembali ke tampilan awal`}>{Math.round(zoom * 100)}%</button>
          <button type="button" className="alat" onClick={() => rf.zoomIn({ duration: 250 })} aria-label="Perbesar"><Plus size={18} /></button>
          <button type="button" className="alat" onClick={semua} aria-label="Lihat seluruh peta"><Maximize size={17} /></button>
        </div>
      </motion.div>
    </div>
  )
}
