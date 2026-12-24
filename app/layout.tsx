import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import type { ReactNode } from 'react'
import './globals.css'

const geist = localFont({ src: './fonts/geist.woff2', weight: '100 900', variable: '--font-geist', display: 'swap' })

export const metadata: Metadata = {
  title: { default: 'Peta Kurikulum Fikom UMI', template: '%s | Peta Kurikulum Fikom UMI' },
  description: 'Peta interaktif kurikulum Teknik Informatika dan Sistem Informasi, Fakultas Ilmu Komputer Universitas Muslim Indonesia.',
}
export const viewport: Viewport = { viewportFit: 'cover', themeColor: [{ media: '(prefers-color-scheme: light)', color: '#dadada' }, { media: '(prefers-color-scheme: dark)', color: '#070707' }] }

const tema = `try{var t=JSON.parse(localStorage.getItem('pk-tema-2'))}catch(e){}document.documentElement.dataset.tema=t||(matchMedia('(prefers-color-scheme: dark)').matches?'gelap':'terang')`

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={geist.variable} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: tema }} /></head>
      <body>{children}</body>
    </html>
  )
}
