'use client'
import { createContext, useContext, type RefObject } from 'react'
import type { Prodi } from '@/lib/kurikulum'

export type Perintah = { keSemester: (n: number) => void; kePilihan: () => void }
export type Konteks = {
  prodi: Prodi
  mk: string | null
  pilih: (kode: string | null) => void
  cpl: string | null
  setCpl: (id: string | null) => void
  jalur: boolean
  setJalur: (v: boolean) => void
  /** Rentang semester yang sedang terlihat, untuk kapsul di bilah atas. */
  rentang: [number, number] | null
  setRentang: (r: [number, number] | null) => void
  perintah: RefObject<Perintah | null>
}
export const Ctx = createContext<Konteks | null>(null)
export const useApp = () => useContext(Ctx)!
