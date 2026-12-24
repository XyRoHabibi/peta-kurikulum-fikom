# Peta Kurikulum Fikom UMI

Peta interaktif kurikulum Teknik Informatika dan Sistem Informasi. Next.js 16, React 19, TypeScript, Tailwind CSS 4, React Flow, Motion.

```
npm install
npm run dev        # pengembangan, http://localhost:3000
npm run build      # versi produksi
npm start
```

## Kontributor

Kartu baru dipasang setelah seseorang membantu, dengan menambah satu objek di `data/kontributor.json`:

- **Lewat kode:** ditambahkan orang itu sendiri di dalam pull request-nya, lalu tampil setelah di-merge.
- **Data dan ide:** ditambahkan pengelola setelah masukannya diterima.

Teks alurnya ada di `lib/kontributor.ts`.

- Kontak yang tidak ditulis disembunyikan; kontak berisi `""` tampil sebagai "Belum diisi".
- Foto (persegi, minimal 208 x 208 px) ditaruh di `public/kontributor/`, lalu tulis `"foto": "/kontributor/nama.webp"`. Tanpa foto, yang tampil adalah inisial.
- Setelah proyek ini punya repo GitHub, isi `REPO` di `lib/kontributor.ts`. Tombol di jalur kode akan membuka repo tersebut.

## Suara

Disintesis di `lib/suara.ts` dengan Web Audio, tanpa file audio. Pengguna bisa mematikannya lewat ikon pengeras suara.

## Kredit

Gagasan peta kurikulum interaktif ini terinspirasi dari [CourseViz Fasilkom UI](https://course.csui.dev). Desain, kode, dan datanya dibuat dan dikumpulkan sendiri.

## Data

Semua data ada di `data/kurikulum.json`. Setiap mata kuliah: `k` kode, `n` nama, `s` SKS, `sem` semester, `w` wajib, `r` rumpun, `u` saran urutan, `d` deskripsi.

- `u` adalah usulan urutan belajar dari topik mata kuliah, **bukan prasyarat resmi**. Bila prasyarat resmi sudah ada, isikan daftar kodenya di `pra`; situs otomatis memakainya sebagai pengganti `u`.
- `r` (rumpun) juga pengelompokan untuk situs ini, bukan ketetapan fakultas.
- Sumber: Curriculum App Fikom UMI, untuk TI dan SI, termasuk pemetaan CPL. Data SI juga sudah dicocokkan dengan Pedoman RPL Fikom UMI 2025.
