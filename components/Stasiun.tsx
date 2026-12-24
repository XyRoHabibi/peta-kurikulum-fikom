import type { ReactNode } from 'react'

/** Lingkaran stasiun, seperti pada peta metro. `isi` 0..1 mengisi cincinnya; penuh berarti lulus. */
export default function Stasiun({ isi = 0, className = '', children }: { isi?: number; className?: string; children?: ReactNode }) {
  return (
    <span className={`stasiun ${className}`} data-penuh={isi >= 1}>
      <svg viewBox="0 0 40 40" aria-hidden>
        <circle className="stasiun-dasar" cx="20" cy="20" r="18" /><circle className="stasiun-tepi" cx="20" cy="20" r="18" />
        <circle className="stasiun-isi" cx="20" cy="20" r="18" pathLength={1} strokeDasharray={`${isi} 1`} transform="rotate(-90 20 20)" />
      </svg>
      <span>{children}</span>
    </span>
  )
}
