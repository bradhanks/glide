import { type Metadata } from 'next'
import { QuoteCalculator } from '@/components/QuoteCalculator'

export const metadata: Metadata = {
  title: 'Get a Free Quote',
  description:
    'Get an instant quote for professional window cleaning services. Enter your address and home size to see your price in seconds.',
}

export default function QuotePage() {
  return <QuoteCalculator />
}
