'use client'
import { baca } from './simpanan'

/* Semua suara disintesis langsung di browser (Web Audio), tanpa file audio.
   Tiap semester punya satu nada pentatonik, sehingga jalur mata kuliah terdengar sebagai melodi yang menanjak. */
export const KUNCI_SUARA = 'pk-suara'
const NADA = [262, 294, 330, 392, 440, 523, 587, 659]
let ctx: AudioContext | null = null, induk: GainNode

function siap() {
  // Browser melarang suara sebelum pengguna berinteraksi; tanpa cek ini nadanya akan menumpuk lalu berbunyi terlambat.
  if (!baca(KUNCI_SUARA, true) || navigator.userActivation?.hasBeenActive === false) return null
  if (!ctx) {
    try { ctx = new AudioContext() } catch { return null }
    induk = ctx.createGain(); induk.gain.value = 0.95
    const lembut = ctx.createBiquadFilter(); lembut.type = 'lowpass'; lembut.frequency.value = 3600
    induk.connect(lembut).connect(ctx.destination)
  }
  if (ctx.state !== 'running') void ctx.resume()
  return ctx
}

function petik(f: number, tunda = 0, keras = 0.16, lama = 0.4, bentuk: OscillatorType = 'triangle') {
  const c = siap()
  if (!c) return
  const t = c.currentTime + 0.01 + tunda
  for (const [kali, kuat] of [[1, 1], [2, 0.22]]) {
    const o = c.createOscillator(), g = c.createGain()
    o.type = bentuk; o.frequency.value = f * kali
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(keras * kuat, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + lama / kali)
    o.connect(g).connect(induk); o.start(t); o.stop(t + lama + 0.02)
  }
}

export const bunyi = {
  ketuk: () => petik(520, 0, 0.09, 0.07, 'sine'),
  semester: (n: number) => petik(NADA[n - 1], 0, 0.17, 0.5),
  buka: () => { petik(392, 0, 0.09, 0.14, 'sine'); petik(587, 0.05, 0.09, 0.2, 'sine') },
  tutup: () => { petik(523, 0, 0.08, 0.13, 'sine'); petik(349, 0.05, 0.08, 0.18, 'sine') },
  lulus: () => [523, 659, 784, 1047].forEach((f, i) => petik(f, i * 0.07, 0.14, i === 3 ? 0.8 : 0.35)),
  batal: () => [494, 392].forEach((f, i) => petik(f, i * 0.08, 0.1, 0.25)),
  tema: (gelap: boolean) => (gelap ? [440, 330, 220] : [330, 440, 659]).forEach((f, i) => petik(f, i * 0.06, 0.1, 0.45, 'sine')),
  /** Mainkan semester yang dilewati sebuah jalur, berurutan. Nada `pusat` paling jelas. */
  jalur: (semester: number[], pusat: number) =>
    [...new Set([...semester, pusat])].sort((a, b) => a - b).forEach((n, i) => petik(NADA[n - 1], i * 0.085, n === pusat ? 0.2 : 0.1, n === pusat ? 0.75 : 0.35)),
}

/** Suara umum untuk tombol dan tautan. `data-bunyi=""` berarti elemen itu mengurus suaranya sendiri. */
export function dengarKlik(e: MouseEvent) {
  const el = (e.target as Element).closest?.<HTMLElement>('button, a, [role=option]')
  if (!el || el.dataset.bunyi === '' || el.dataset.kode || el.dataset.buka) return
  if (el.dataset.semester) return bunyi.semester(+el.dataset.semester)
  const lebar = el.getAttribute('aria-expanded')
  if (lebar) return lebar === 'true' ? bunyi.tutup() : bunyi.buka()
  bunyi.ketuk()
}
