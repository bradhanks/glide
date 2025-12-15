import { NextResponse } from 'next/server'
import { tokenStore } from '@/lib/quote-tokens'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const token = String(body?.token || '').trim()

    if (!token) {
      return NextResponse.json({ error: 'Token is required' }, { status: 400 })
    }

    const entry = tokenStore.get(token)
    if (!entry) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 400 })
    }

    if (entry.used) {
      return NextResponse.json({ error: 'Token already used' }, { status: 400 })
    }

    if (Date.now() > entry.expiresAt) {
      tokenStore.delete(token)
      return NextResponse.json({ error: 'Token expired' }, { status: 400 })
    }

    entry.used = true
    tokenStore.set(token, entry)

    // In production, send the actual quote email here.
    return NextResponse.json({ verified: true })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to verify token' }, { status: 500 })
  }
}

