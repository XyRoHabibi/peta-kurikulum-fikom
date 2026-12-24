'use client'
import { Handle, Position, type Edge, type EdgeProps, type Node, type NodeProps } from '@xyflow/react'
import { ArrowDown, Check } from 'lucide-react'
import { memo, type CSSProperties, type PointerEvent } from 'react'
import type { Mk } from '@/lib/kurikulum'
import type { Judul } from '@/lib/tataletak'
import Pip from './Pip'

export type Status = 'diam' | 'redup' | 'hulu' | 'hilir' | 'pusat' | 'cpl' | 'hilang'
export type NodeMk = Node<{ mk: Mk; status: Status; lulus: boolean; tunda: number; sebelum: string }, 'mk'>
export type NodeJudul = Node<{ judul: Judul; tunda: number }, 'judul'>
export type EdgeUrutan = Edge<{ d: string; x1: number; x2: number; status: 'diam' | 'redup' | 'hulu' | 'hilir'; tunda: number }, 'urutan'>

/* Kartu miring mengikuti kursor; nilai ditulis langsung ke CSS agar tidak memicu render. */
function miring(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== 'mouse') return
  const el = e.currentTarget, r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height
  el.style.setProperty('--rx', `${(0.5 - y) * 16}deg`); el.style.setProperty('--ry', `${(x - 0.5) * 18}deg`)
  el.style.setProperty('--gx', `${x * 100}%`); el.style.setProperty('--gy', `${y * 100}%`)
}
function tegak(e: PointerEvent<HTMLElement>) { for (const v of ['--rx', '--ry']) e.currentTarget.style.removeProperty(v) }

export const KartuMk = memo(function KartuMk({ data: { mk, status, lulus, tunda, sebelum } }: NodeProps<NodeMk>) {
  return (
    <div className="masuk" style={{ '--tunda': `${tunda}ms` } as CSSProperties}>
      <Handle type="target" position={Position.Left} isConnectable={false} />
      <button type="button" data-kode={mk.kode} data-status={status} tabIndex={status === 'hilang' ? -1 : 0} aria-pressed={status === 'pusat'}
        aria-label={`${mk.nama}, ${mk.sks} SKS${lulus ? ', lulus' : ''}`} onPointerMove={miring} onPointerLeave={tegak}
        className={`kartu ${mk.wajib ? `s${mk.semester}` : 'sp'}`}>
        <span className="kartu-bayang" />
        <span className="kartu-muka">
          <span className="kilau" />
          <span className="jauh">{mk.nama}</span>
          <span className="dekat">
            <span className="dekat-nama">{mk.nama}</span>
            <span className="dekat-kaki">
              <span className="flex items-center justify-between"><span className="opacity-90">{mk.kode}</span><span className="flex items-center gap-1.5 font-semibold"><Pip n={mk.sks} />{mk.sks} SKS</span></span>
              <span className="truncate"><span className="opacity-90">{sebelum ? 'Setelah ' : mk.ke.length ? 'Titik awal jalur' : 'Berdiri sendiri'}</span>{sebelum}</span>
            </span>
          </span>
        </span>
        {mk.dari.length > 0 && <span className="port kiri" />}{mk.ke.length > 0 && <span className="port kanan" />}
        {lulus && <span className="cap"><Check size={17} strokeWidth={3.2} /></span>}
        <span className="siku" />
      </button>
      <Handle type="source" position={Position.Right} isConnectable={false} />
    </div>
  )
})

export const JudulPeta = memo(function JudulPeta({ data: { judul: j, tunda } }: NodeProps<NodeJudul>) {
  const gaya = { '--tunda': `${tunda}ms` } as CSSProperties
  if (j.jenis === 'semester') return <div className="masuk w-62 text-center" style={gaya}><h2 className="text-[31px] leading-tight font-medium tracking-[-0.025em]">{j.teks}</h2>{j.sub && <p className="text-[19px] leading-tight text-redup">{j.sub}</p>}</div>
  if (j.jenis === 'pilihan') return <div className="masuk judul-alas" style={gaya}><h2 className="text-[50px] leading-[1.15] font-medium tracking-[-0.035em]">{j.teks}</h2><p className="mt-1 text-[22px] text-redup">{j.sub}</p></div>
  if (j.jenis === 'kelompok') return <h3 className="masuk text-[24px] font-medium tracking-[-0.02em]" style={gaya}>{j.teks}</h3>
  return <div className="masuk" style={gaya}><button type="button" data-ke-pilihan className="hampa"><span>{j.teks}</span><ArrowDown size={24} aria-hidden /></button></div>
})

export const GarisUrutan = memo(function GarisUrutan({ id, data }: EdgeProps<EdgeUrutan>) {
  if (!data) return null
  const { d, x1, x2, status, tunda } = data, nyala = status === 'hulu' || status === 'hilir', g = `g-${id}`
  return (
    <g className="garis" data-status={status} style={{ '--tunda': `${tunda}ms` } as CSSProperties}>
      <defs><linearGradient id={g} gradientUnits="userSpaceOnUse" x1={x1} x2={x2 === x1 ? x1 + 1 : x2} y1="0" y2="0"><stop offset="0" stopOpacity={nyala ? 0.75 : 0.28} /><stop offset="0.85" stopOpacity="1" /></linearGradient></defs>
      <path d={d} pathLength={1} className="garis-badan" stroke={`url(#${g})`} />
      {nyala && <><path d={d} pathLength={1} className="komet" /><path d={d} pathLength={1} className="komet inti" /></>}
    </g>
  )
})
