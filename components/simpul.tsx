'use client'
import { Handle, Position, type Edge, type EdgeProps, type Node, type NodeProps } from '@xyflow/react'
import { ArrowDown, Check } from 'lucide-react'
import { memo, type CSSProperties, type PointerEvent } from 'react'
import type { Mk } from '@/lib/kurikulum'
import type { Judul } from '@/lib/tataletak'
import Stasiun from './Stasiun'

export type Status = 'diam' | 'redup' | 'hulu' | 'hilir' | 'pusat' | 'cpl' | 'hilang'
export type NodeMk = Node<{ mk: Mk; status: Status; lulus: boolean; tunda: number; sebelum: string }, 'mk'>
export type NodeJudul = Node<{ judul: Judul; tunda: number }, 'judul'>
export type EdgeUrutan = Edge<{ d: string; status: 'diam' | 'redup' | 'hulu' | 'hilir'; tunda: number }, 'urutan'>

/* Posisi kursor dalam persen, sehingga cahaya tetap tepat di zoom berapa pun. */
const cahaya = (e: PointerEvent<HTMLElement>) => {
  const k = e.currentTarget, r = k.getBoundingClientRect()
  k.style.setProperty('--cx', `${((e.clientX - r.left) / r.width) * 100}%`)
  k.style.setProperty('--cy', `${((e.clientY - r.top) / r.height) * 100}%`)
}

export const KartuMk = memo(function KartuMk({ data: { mk, status, lulus, tunda, sebelum } }: NodeProps<NodeMk>) {
  return (
    <div className="masuk" style={{ '--tunda': `${tunda}ms` } as CSSProperties}>
      <Handle type="target" position={Position.Left} isConnectable={false} />
      <button type="button" onPointerMove={cahaya} data-kode={mk.kode} data-status={status} data-lulus={lulus} tabIndex={status === 'hilang' ? -1 : 0} aria-pressed={status === 'pusat'}
        aria-label={`${mk.nama}, ${mk.sks} SKS${lulus ? ', lulus' : ''}`} className={`kartu ${mk.wajib ? `sem-${mk.semester}` : 'kartu-pilihan'}`}>
        
        <span className="jauh">{mk.nama.replace('/', '/\u200b')}</span>
        <span className="dekat"><span className="truncate text-[11.5px] opacity-90">{mk.kode}</span><span className="dekat-nama">{mk.nama}</span>
          <span className="truncate text-[11.5px]"><span className="opacity-90">{sebelum ? 'Setelah ' : mk.ke.length ? 'Titik awal jalur' : 'Berdiri sendiri'}</span>{sebelum}</span></span>
        <Stasiun className="kartu-sks" isi={lulus ? 1 : 0}>{lulus ? <Check size={24} strokeWidth={3.2} /> : mk.sks}</Stasiun>
        {mk.dari.length > 0 && <span className="port kiri" />}{mk.ke.length > 0 && <span className="port kanan" />}
      </button>
      <Handle type="source" position={Position.Right} isConnectable={false} />
    </div>
  )
})

export const JudulPeta = memo(function JudulPeta({ data: { judul: j, tunda } }: NodeProps<NodeJudul>) {
  const gaya = { '--tunda': `${tunda}ms` } as CSSProperties
  if (j.jenis === 'semester') return <div className="masuk flex w-62 items-center gap-3.5" style={gaya}><Stasiun className="size-15 text-[26px]">{j.n}</Stasiun><div><h2 className="text-[27px] leading-tight font-medium tracking-[-0.025em]">{j.teks}</h2>{j.sub && <p className="text-[18px] leading-tight text-redup">{j.sub}</p>}</div></div>
  if (j.jenis === 'pilihan') return <div className="masuk judul-alas" style={gaya}><h2 className="text-[50px] leading-[1.15] font-medium tracking-[-0.035em]">{j.teks}</h2><p className="mt-1 text-[22px] text-redup">{j.sub}</p></div>
  if (j.jenis === 'kelompok') return <h3 className="masuk text-[24px] font-medium tracking-[-0.02em]" style={gaya}>{j.teks}</h3>
  return <div className="masuk" style={gaya}><button type="button" data-ke-pilihan className="hampa"><span>{j.teks}</span><ArrowDown size={24} aria-hidden /></button></div>
})

export const GarisUrutan = memo(function GarisUrutan({ data }: EdgeProps<EdgeUrutan>) {
  if (!data) return null
  const { d, status, tunda } = data, nyala = status === 'hulu' || status === 'hilir'
  return (
    <g className="garis" data-status={status} style={{ '--tunda': `${tunda}ms` } as CSSProperties}>
      {nyala && <><path d={d} className="pendar" /><path d={d} className="selubung" /></>}
      <path d={d} pathLength={1} className="garis-badan" />
      {nyala && <path d={d} className="manik" />}
    </g>
  )
})
