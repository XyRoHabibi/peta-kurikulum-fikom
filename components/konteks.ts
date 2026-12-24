'use client'
import { createContext, useContext, type RefObject } from 'react'
import type { Prodi, Rumpun } from '@/lib/kurikulum'

export type Perintah = { keSemester: (n: number) => void; kePilihan: () => void }
export type Konteks = {
  prodi: Prodi
  mk: string | null
  pilih: (kode: string | null) => void
  cpl: string | null
  setCpl: (id: string | null) => void
  rumpun: Rumpun | null
  setRumpun: (r: Rumpun | null) => void
  jalur: boolean
  setJalur: (v: boolean) => void
  /** Rentang semester yang sedang terlihat, untuk kapsul di bilah atas. */
  rentang: [number, number] | null
  setRentang: (r: [number, number] | null) => void
  /** Tempat tombol zoom pada bilah bawah, diisi oleh Peta. */
  wadahZoom: HTMLElement | null
  perintah: RefObject<Perintah | null>
}
export const Ctx = createContext<Konteks | null>(null)
export const useApp = () => useContext(Ctx)!
