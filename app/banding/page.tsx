import type { Metadata } from 'next'
import Banding from '@/components/Banding'
import Kepala from '@/components/Kepala'

export const metadata: Metadata = { title: 'Bandingkan TI dan SI' }

export default function HalamanBanding() {
  return (
    <div className="flex h-dvh flex-col">
      <Kepala aktif={null} />
      <Banding />
    </div>
  )
}
