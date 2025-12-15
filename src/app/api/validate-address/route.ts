import { NextResponse } from 'next/server'

type GoogleAddressValidationResponse = {
  result?: {
    metadata?: {
      residential?: boolean
    }
  }
  error?: {
    message?: string
  }
}

export async function POST(req: Request) {
  const { address } = await req.json().catch(() => ({ address: '' }))

  if (!address || typeof address !== 'string') {
    return NextResponse.json({ error: 'address is required' }, { status: 400 })
  }

  const apiKey = process.env.GOOGLE_MAPS_KEY
  if (!apiKey) {
    return NextResponse.json({ error: 'Missing GOOGLE_MAPS_KEY' }, { status: 500 })
  }

  const url = `https://addressvalidation.googleapis.com/v1:validateAddress?key=${apiKey}`

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        address: {
          regionCode: 'US',
          addressLines: [address],
        },
      }),
    })

    if (!response.ok) {
      const text = await response.text()
      return NextResponse.json(
        { error: `Upstream error ${response.status}: ${text || response.statusText}` },
        { status: 502 },
      )
    }

    const data: GoogleAddressValidationResponse = await response.json()
    const isResidential = data.result?.metadata?.residential
    const verdict =
      isResidential === true ? 'residential' : isResidential === false ? 'commercial' : 'unknown'

    return NextResponse.json({ isResidential, verdict })
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}

