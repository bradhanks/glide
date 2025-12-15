import { type Metadata } from 'next'
import { QuoteCalculator } from '@/components/QuoteCalculator'

export const metadata: Metadata = {
  title: 'Get a Free Quote',
  description:
    'Get an instant quote for professional window cleaning services. Enter your address and home size to see your price in seconds.',
}

type QuotePageProps = {
  searchParams?: Promise<{
    address?: string
    addr?: string
  }>
}

export default async function QuotePage({ searchParams }: QuotePageProps) {
  const params = await searchParams
  const initialAddress = params?.address ?? params?.addr ?? ''
  return <QuoteCalculator initialAddress={initialAddress} />
}
