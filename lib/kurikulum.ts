import mentah from '@/data/kurikulum.json'

export type IdProdi = 'ti' | 'si'
export type Rumpun = keyof typeof mentah.rumpun
type MkMentah = {
  k: string; n: string; s: number; sem: number; w: boolean; r: string
  /** Saran urutan belajar. Usulan dari topik mata kuliah, BUKAN prasyarat resmi. */
  u?: string[]
  /** Prasyarat resmi. Isi di data/kurikulum.json bila datanya sudah ada; ia menggantikan `u`. */
  pra?: string[]
  d?: string
}
export type Mk = {
  kode: string; nama: string; sks: number; semester: number; wajib: boolean; rumpun: Rumpun
  dari: string[]; ke: string[]; resmi: boolean; deskripsi?: string
}
export type Cpl = { id: string; t: string; d: string; m: { id: string; d: string; k: string[] }[] }
export type Prodi = { id: IdProdi; nama: string; mk: Mk[]; peta: Map<string, Mk>; cpl: Cpl[] }

export const RUMPUN: Record<Rumpun, string> = mentah.rumpun
/** Nama pendek rumpun untuk bilah sorotan. */
export const RUMPUN_PENDEK: Record<Rumpun, string> = { i: 'Keislaman', m: 'Matematika', p: 'Pemrograman', s: 'Sistem & jaringan', d: 'Data & AI', b: 'Bisnis & profesi', r: 'Riset' }
export const SEMESTER = [1, 2, 3, 4, 5, 6, 7, 8]
export const SEMESTER_PILIHAN = [5, 6, 7]

function susun(id: IdProdi): Prodi {
  const p = mentah.prodi[id] as { nama: string; mk: MkMentah[]; cpl: Cpl[] }
  const mk: Mk[] = p.mk.map((c) => ({
    kode: c.k, nama: c.n, sks: c.s, semester: c.sem, wajib: c.w, rumpun: c.r as Rumpun,
    dari: c.pra ?? c.u ?? [], ke: [], resmi: !!c.pra, deskripsi: c.d,
  }))
  const peta = new Map(mk.map((c) => [c.kode, c]))
  for (const c of mk) for (const d of c.dari) peta.get(d)!.ke.push(c.kode)
  return { id, nama: p.nama, mk, peta, cpl: p.cpl }
}
export const PRODI: Record<IdProdi, Prodi> = { ti: susun('ti'), si: susun('si') }

export const jumlahSks = (a: Mk[]) => a.reduce((t, c) => t + c.sks, 0)

export function telusur(p: Prodi, kode: string, arah: 'dari' | 'ke', hasil = new Set<string>()) {
  for (const k of p.peta.get(kode)![arah]) if (!hasil.has(k)) { hasil.add(k); telusur(p, k, arah, hasil) }
  return hasil
}
export const mkCpl = (c: Cpl) => new Set(c.m.flatMap((m) => m.k))

const SINGKATAN: Record<string, string> = {
  pbo: 'berorientasi objek', oop: 'berorientasi objek', rpl: 'rekayasa perangkat lunak', ai: 'kecerdasan buatan', ml: 'machine learning',
  nlp: 'natural language', iot: 'internet of things', hci: 'human computer interaction', imk: 'interaksi manusia', ta: 'tugas akhir', skripsi: 'tugas akhir',
  kp: 'kerja praktek', sim: 'sistem informasi manajemen', database: 'basis data', hrm: 'human resource', scm: 'supply chain', crm: 'hubungan pelanggan',
  spk: 'pendukung keputusan', wsn: 'wireless sensor',
}
/** Cocok bila setiap kata kunci mengawali sebuah kata pada nama, atau bagian dari kode, atau singkatan umum. */
export function cocok(c: Mk, kunci: string) {
  const kata = c.nama.toLowerCase().split(/[^a-z0-9]+/)
  const tes = (s: string) => s.split(/\s+/).every((t) => kata.some((w) => w.startsWith(t)))
  return tes(kunci) || (kunci.length > 2 && c.kode.toLowerCase().includes(kunci)) || (!!SINGKATAN[kunci] && tes(SINGKATAN[kunci]))
}
