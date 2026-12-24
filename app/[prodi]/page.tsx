import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Aplikasi from '@/components/Aplikasi'
import { PRODI, type IdProdi } from '@/lib/kurikulum'

type Props = { params: Promise<{ prodi: string }> }

export const dynamicParams = false
export const generateStaticParams = () => Object.keys(PRODI).map((prodi) => ({ prodi }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { prodi } = await params
  return { title: PRODI[prodi as IdProdi]?.nama }
}

export default async function HalamanProdi({ params }: Props) {
  const { prodi } = await params
  if (!(prodi in PRODI)) notFound()
  return <Aplikasi key={prodi} id={prodi as IdProdi} />
}
