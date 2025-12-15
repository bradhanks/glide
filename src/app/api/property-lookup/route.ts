import { NextRequest, NextResponse } from 'next/server'
import { lookupProperty, type PropertyLookupResult } from '@/lib/property-lookup'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const address = searchParams.get('address')

  if (!address) {
    return NextResponse.json(
      { success: false, error: 'Address is required' },
      { status: 400 },
    )
  }

  try {
    const result = await lookupProperty(address)
    return NextResponse.json(result)
  } catch (error) {
    console.error('Property lookup error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to lookup property' },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { address } = body

    if (!address) {
      return NextResponse.json(
        { success: false, error: 'Address is required' },
        { status: 400 },
      )
    }

    const result = await lookupProperty(address)
    return NextResponse.json(result)
  } catch (error) {
    console.error('Property lookup error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to lookup property' },
      { status: 500 },
    )
  }
}

// Type export for client usage
export type { PropertyLookupResult }
