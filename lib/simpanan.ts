'use client'
import { useSyncExternalStore } from 'react'

/* Mata kuliah terpilih disimpan di alamat (?mk=KODE) agar bisa dibagikan dan tombol kembali berfungsi. */
const URL_BERUBAH = 'pk:url'
const pantauUrl = (f: () => void) => {
  addEventListener('popstate', f); addEventListener(URL_BERUBAH, f)
  return () => { removeEventListener('popstate', f); removeEventListener(URL_BERUBAH, f) }
}
export const useMk = () => useSyncExternalStore(pantauUrl, () => new URLSearchParams(location.search).get('mk'), () => null)
export function setMk(kode: string | null) {
  history.pushState(null, '', kode ? `?mk=${kode}` : location.pathname)
  dispatchEvent(new Event(URL_BERUBAH))
}

/* Nilai kecil di localStorage, sinkron antar komponen. */
const pendengar = new Set<() => void>(), tembolok = new Map<string, unknown>()
const pantau = (f: () => void) => { pendengar.add(f); return () => { pendengar.delete(f) } }
export function baca<T>(kunci: string, bawaan: T): T {
  if (!tembolok.has(kunci)) {
    try { tembolok.set(kunci, JSON.parse(localStorage.getItem(kunci) ?? 'null') ?? bawaan) } catch { tembolok.set(kunci, bawaan) }
  }
  return tembolok.get(kunci) as T
}
export function useSimpanan<T>(kunci: string, bawaan: T) {
  const nilai = useSyncExternalStore(pantau, () => baca(kunci, bawaan), () => bawaan)
  const ubah = (v: T) => { tembolok.set(kunci, v); try { localStorage.setItem(kunci, JSON.stringify(v)) } catch {} pendengar.forEach((f) => f()) }
  return [nilai, ubah] as const
}
const KOSONG: string[] = []
export const useLulus = () => useSimpanan<string[]>('pk-lulus', KOSONG)

export const useMedia = (q: string) => useSyncExternalStore(
  (f) => { const m = matchMedia(q); m.addEventListener('change', f); return () => m.removeEventListener('change', f) },
  () => matchMedia(q).matches, () => false)
export const useKecil = () => useMedia('(max-width: 860px)')

const diam = () => () => {}
export const useSiap = () => useSyncExternalStore(diam, () => true, () => false)
