import data from '@/data/kontributor.json'

/** Repo GitHub proyek ini. Selama kosong, jalur kode mengarah ke email pengelola. */
export const REPO: string = 'XyRoHabibi/peta-kurikulum-fikom'

/** Kontak: tidak ditulis = disembunyikan, "" = tampil sebagai "Belum diisi". */
export type Orang = { nama: string; peran: string; pembuat?: boolean; prodi: string; foto?: string; web?: string; email?: string; linkedin?: string; github?: string }
export const KONTRIBUTOR: Orang[] = data

const surat = (judul: string, isi: string) =>
  `mailto:${KONTRIBUTOR.find((o) => o.pembuat)?.email ?? ''}?subject=${encodeURIComponent(judul)}&body=${encodeURIComponent(isi)}`

export type Jalur = { id: string; nama: string; langkah: [string, string][]; hasil: string; tombol: string; url: string; catatan?: string }
export const JALUR: Jalur[] = [
  {
    id: 'kode', nama: 'Lewat kode',
    langkah: [
      ['Fork repo', 'Salin proyek ini ke akun GitHub Anda.'],
      ['Ubah kodenya', 'Perbaiki bug, tampilan, atau tambah fitur.'],
      ['Sertakan kartu Anda', 'Tulis di data/kontributor.json, di perubahan yang sama.'],
      ['Kirim pull request', 'Pengelola memeriksa, lalu menyetujui.'],
    ],
    hasil: 'Kode masuk, kartu Anda tampil di sini',
    ...(REPO
      ? { tombol: 'Buka repo di GitHub', url: `https://github.com/${REPO}` }
      : { tombol: 'Tanya lewat email', url: surat('Kontribusi kode Peta Kurikulum', 'Halo, saya ingin membantu lewat kode.\n\nYang ingin saya kerjakan:\nAkun GitHub saya:\n'), catatan: 'Repo GitHub belum dibuka.' }),
  },
  {
    id: 'data', nama: 'Data dan ide',
    langkah: [
      ['Temukan yang bisa dibantu', 'Data keliru, prasyarat resmi, atau ide fitur.'],
      ['Kirim ke pengelola', 'Sebutkan mata kuliah dan sumbernya.'],
      ['Tunggu diperiksa', 'Pengelola mencocokkan dengan sumber resmi.'],
    ],
    hasil: 'Diterima, pengelola memasang kartu Anda',
    tombol: 'Kirim lewat email',
    url: surat('Masukan Peta Kurikulum Fikom UMI', 'Halo, saya ingin membantu.\n\nJenis (data keliru / prasyarat resmi / ide):\nMata kuliah dan prodi:\nYang perlu diubah:\nSumber:\n'),
  },
]
