import Link from 'next/link'

export default function TidakAda() {
  return (
    <main className="grid h-dvh place-content-center gap-4 p-6 text-center">
      <h1 className="text-3xl font-medium tracking-tight">Halaman ini tidak ada</h1>
      <Link href="/ti" className="tombol justify-self-center">Buka peta kurikulum</Link>
    </main>
  )
}
