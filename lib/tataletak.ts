import { SEMESTER, SEMESTER_PILIHAN, type Mk, type Prodi } from './kurikulum'

export const W = 248, H = 108, GX = 96, GY = 30, ATAS = 92
const SX = W + GX, SY = H + GY
export const LEBAR = 8 * SX - GX
export const xSemester = (n: number) => (n - 1) * SX

type Titik = { x: number; y: number; kolom: number; pilihan: boolean }
export type Judul = { id: string; jenis: 'semester' | 'pilihan' | 'kelompok' | 'hampa'; teks: string; sub?: string; x: number; y: number; n?: number }
export type TataLetak = { posisi: Map<string, Titik>; judul: Judul[]; tinggi: number; lajur: number }

/** Kolom per semester. Urutan baris dipilih agar garis sesedikit mungkin bersilangan. */
export function tata(p: Prodi, saring: Set<string> | null): TataLetak {
  const ada = (c: Mk) => !saring || saring.has(c.kode)
  let kolom = SEMESTER.map((n) => ({ n, a: p.mk.filter((c) => c.wajib && c.semester === n && ada(c)) }))
  if (saring) kolom = kolom.filter((k) => k.a.length)
  const baris = new Map<string, number>()
  for (const k of kolom) k.a.forEach((c, i) => baris.set(c.kode, i))
  const nilai = (c: Mk) => {
    const r = [...c.dari, ...c.ke].flatMap((x) => baris.get(x) ?? [])
    return r.length ? r.reduce((a, b) => a + b, 0) / r.length : 50
  }
  for (let t = 0; t < 10; t++) for (const k of t % 2 ? [...kolom].reverse() : kolom) {
    k.a = k.a.map((c) => [c, nilai(c)] as const).sort((x, y) => x[1] - y[1]).map((x) => x[0])
    k.a.forEach((c, i) => baris.set(c.kode, i))
  }
  const posisi = new Map<string, Titik>(), judul: Judul[] = []
  const maks = Math.max(1, ...kolom.map((k) => k.a.length))
  kolom.forEach((k, i) => {
    const sks = k.a.reduce((t, c) => t + c.sks, 0)
    judul.push({ id: `sem-${k.n}`, jenis: 'semester', teks: `Semester ${k.n}`, sub: saring ? undefined : sks ? `${sks} SKS` : 'Pilihan saja', x: i * SX, y: 0, n: k.n })
    if (!k.a.length) judul.push({ id: `hampa-${k.n}`, jenis: 'hampa', teks: 'Lihat mata kuliah pilihan', x: i * SX, y: ATAS })
    k.a.forEach((c, j) => posisi.set(c.kode, { x: i * SX, y: ATAS + j * SY, kolom: i, pilihan: false }))
  })
  let tinggi = ATAS + maks * SY
  const yp = tinggi + 78, pil = p.mk.filter((c) => !c.wajib && ada(c))
  if (pil.length) {
    judul.push({ id: 'pilihan', jenis: 'pilihan', teks: 'Mata Kuliah Pilihan', sub: `${pil.length} mata kuliah, ditawarkan di semester 5 sampai 7`, x: 0, y: yp })
    let awal = 0 // pada mode jalur, kelompok dirapatkan
    SEMESTER_PILIHAN.forEach((n, g) => {
      const a = pil.filter((c) => c.semester === n)
      if (!a.length) return
      const k0 = saring ? awal : g * 3
      awal += Math.min(2, a.length)
      judul.push({ id: `kel-${n}`, jenis: 'kelompok', teks: `Semester ${n}`, x: k0 * SX, y: yp + 156 })
      a.forEach((c, i) => {
        const y = yp + 208 + (i >> 1) * SY
        posisi.set(c.kode, { x: (k0 + (i % 2)) * SX, y, kolom: k0 + (i % 2), pilihan: true })
        tinggi = Math.max(tinggi, y + H)
      })
    })
  }
  return { posisi, judul, tinggi, lajur: yp + 128 }
}

/** Garis bersudut 45 derajat seperti peta metro; sudutnya sama dengan sudut kartu. */
const siku = (t: number[][], r: number) => {
  let d = `M${t[0]}`
  for (let i = 1; i < t.length - 1; i++) {
    const [a, b, c] = [t[i - 1], t[i], t[i + 1]]
    const u = Math.hypot(b[0] - a[0], b[1] - a[1]), v = Math.hypot(c[0] - b[0], c[1] - b[1]), q = Math.min(r, u / 2, v / 2)
    if (q < 0.5) continue
    d += `L${b[0] - ((b[0] - a[0]) / u) * q} ${b[1] - ((b[1] - a[1]) / u) * q}L${b[0] + ((c[0] - b[0]) / v) * q} ${b[1] + ((c[1] - b[1]) / v) * q}`
  }
  return d + `L${t[t.length - 1]}`
}

/** Rel antarkolom. Tiap baris punya jalurnya sendiri di sela kolom, sehingga garis dari kartu berbeda tidak menumpuk. */
export function garis(t: TataLetak, a: string, b: string) {
  const A = t.posisi.get(a)!, B = t.posisi.get(b)!
  const x1 = A.x + W, y1 = A.y + H / 2, x2 = B.x, y2 = B.y + H / 2
  const rel = (p: Titik) => ((Math.round((p.y - ATAS) / SY) * 3) % 7 - 3) * 8
  const ga = x1 + GX / 2 + rel(A), gb = x2 - GX / 2 + rel(A)
  if (B.pilihan) { const l = t.lajur + rel(A) / 1.6; return { d: siku([[x1, y1], [ga, y1], [ga, l], [gb, l], [gb, y2], [x2, y2]], 16), x1 } }
  if (B.kolom - A.kolom === 1) return { d: Math.abs(y1 - y2) < 1 ? `M${x1} ${y1}H${x2}` : siku([[x1, y1], [ga, y1], [ga, y2], [x2, y2]], 16), x1 }
  let lajur = 0, terbaik = Infinity
  for (let r = 0; r < 10; r++) {
    const l = ATAS + r * SY - GY / 2, biaya = Math.abs(l - y1) + Math.abs(l - y2) + r * 0.01
    if (biaya < terbaik) { terbaik = biaya; lajur = l + rel(A) / 2.6 }
  }
  return { d: siku([[x1, y1], [ga, y1], [ga, lajur], [gb, lajur], [gb, y2], [x2, y2]], 16), x1 }
}
