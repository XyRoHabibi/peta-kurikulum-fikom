# Peta Kurikulum Fikom UMI

Peta interaktif kurikulum **Teknik Informatika** dan **Sistem Informasi**, Fakultas Ilmu Komputer Universitas Muslim Indonesia. Lihat semua mata kuliah dari semester 1 sampai 8 dalam satu layar, telusuri kaitannya, dan tandai yang sudah lulus.

![Peta dengan mata kuliah Struktur Data dipilih, lengkap dengan jalur belajarnya](docs/peta-terang.webp)

## Fitur

- **Peta kurikulum.** 110 mata kuliah dari dua prodi, bisa digeser dan di-zoom. Warna kartu makin pekat dari semester 1 ke 8.
- **Jalur belajar.** Pilih satu mata kuliah untuk melihat apa yang sebaiknya dipelajari dulu dan apa yang terbuka setelahnya.
- **Sorotan.** Tampilkan mata kuliah menurut rumpun ilmu atau capaian pembelajaran lulusan (CPL).
- **Progres kelulusan.** Tandai mata kuliah yang sudah lulus dan pantau jumlah SKS tiap semester. Tersimpan di browser, tanpa akun.
- **Bandingkan TI dan SI.** Lihat perbedaan arah SKS serta mata kuliah yang sama dan yang khas.
- **Tampilan daftar, mode gelap, dan suara.** Bisa dipakai di HP maupun komputer.

<details>
<summary>Lihat mode gelap</summary>

![Peta kurikulum dalam mode gelap](docs/peta-gelap.webp)

</details>

Pintasan: `/` atau `Ctrl K` untuk mencari, `Esc` untuk menutup pilihan.

## Menjalankan di komputer sendiri

Butuh [Node.js](https://nodejs.org) versi 20.9.0 atau lebih baru.

```bash
git clone https://github.com/XyRoHabibi/peta-kurikulum-fikom.git
cd peta-kurikulum-fikom
npm install
npm run dev
```

Buka http://localhost:3000.

| Perintah | Kegunaan |
|---|---|
| `npm run dev` | Mode pengembangan |
| `npm run build` | Membuat versi produksi |
| `npm start` | Menjalankan versi produksi |
| `npm run typecheck` | Memeriksa tipe TypeScript |

Dibuat dengan Next.js 16, React 19, TypeScript, Tailwind CSS 4, React Flow, dan Motion.

## Struktur

| Folder | Isi |
|---|---|
| `app/` | Halaman, gaya, dan font |
| `components/` | Peta, daftar, panel detail, dan bagian antarmuka lain |
| `lib/` | Pengolahan data, tata letak peta, suara, dan penyimpanan |
| `data/` | Data kurikulum dan kontributor |

## Tentang data

Sumbernya Curriculum App Fikom UMI, termasuk pemetaan CPL. Data SI juga dicocokkan dengan Pedoman RPL Fikom UMI 2025.

> [!IMPORTANT]
> Garis antar mata kuliah adalah **saran urutan belajar** yang disusun dari topiknya, **bukan prasyarat resmi**. Rumpun ilmu juga pengelompokan untuk situs ini. Pastikan rencana studi Anda dengan bagian akademik.

Semua mata kuliah ada di `data/kurikulum.json`:

| Kunci | Arti |
|---|---|
| `k`, `n`, `d` | Kode, nama, dan deskripsi |
| `s`, `sem` | SKS dan semester |
| `w` | `true` untuk mata kuliah wajib |
| `r` | Rumpun ilmu |
| `u` | Saran urutan: kode mata kuliah yang sebaiknya dipelajari dulu |
| `pra` | Prasyarat resmi. Jika diisi, dipakai sebagai pengganti `u` |

## Berkontribusi

Menemukan data yang keliru, tahu prasyarat resminya, atau punya ide fitur? Bantuan Anda diterima.

1. Fork repo ini dan buat branch baru.
2. Kerjakan perubahannya, lalu pastikan `npm run typecheck` dan `npm run build` berhasil.
3. Tambahkan kartu Anda di `data/kontributor.json`, di perubahan yang sama.
4. Kirim pull request. Setelah disetujui, kartu Anda tampil di halaman Kontributor.

Contoh kartu:

```json
{
  "nama": "Nama Anda",
  "peran": "Kontributor data",
  "prodi": "Sistem Informasi, Fikom UMI",
  "foto": "/kontributor/nama.webp",
  "github": "akun-github"
}
```

`web`, `email`, dan `linkedin` boleh ditambahkan. Kontak yang tidak ditulis tidak ditampilkan. Foto berbentuk persegi, minimal 208 x 208 px, disimpan di `public/kontributor/`; tanpa foto, yang tampil adalah inisial.

Tidak menulis kode? Kirim masukan lewat email di halaman Kontributor.

## Kredit

- Dibuat oleh [Naufal Habibi](https://github.com/XyRoHabibi).
- Gagasannya terinspirasi dari [CourseViz Fasilkom UI](https://course.csui.dev). Desain dan kodenya dibuat sendiri.
- Font [Geist](https://vercel.com/font), lisensinya di `app/fonts/LICENSE-Geist.txt`.
