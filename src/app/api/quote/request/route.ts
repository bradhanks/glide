import { NextResponse } from 'next/server'
import { randomUUID } from 'crypto'
import { tokenStore, recordRate, isRateLimited } from '@/lib/quote-tokens'

const RATE_LIMIT_MAX = 3

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const email = String(body?.email || '').trim().toLowerCase()
    const address = String(body?.address || '').trim()
    const turnstileToken = String(body?.turnstileToken || '').trim()

    if (!email || !address) {
      return NextResponse.json({ error: 'Email and address are required' }, { status: 400 })
    }

    // Very light email shape check
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Invalid email' }, { status: 400 })
    }

    // Demo turnstile check: require a token to be present
    if (!turnstileToken) {
      return NextResponse.json({ error: 'Bot protection token missing' }, { status: 400 })
    }

    const attempts = recordRate(email)
    if (attempts > RATE_LIMIT_MAX) {
      return NextResponse.json({ error: 'Too many requests, please try later' }, { status: 429 })
    }

    const token = randomUUID()
    const expiresAt = Date.now() + 30 * 60 * 1000 // 30 minutes

    tokenStore.set(token, { email, address, expiresAt, used: false })

    // In production, send an email with this token link
    // For demo, we just return the token so the client can auto-verify.
    return NextResponse.json({
      verificationRequired: true,
      token,
      expiresAt,
      message: 'Verification email would be sent in production.',
    })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create verification' }, { status: 500 })
  }
}
