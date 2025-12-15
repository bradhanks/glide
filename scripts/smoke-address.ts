/**
 * Quick smoke test for address lookups.
 * Run while your Next dev server is running: npm run smoke:address -- --address "123 Main St, Anytown"
 */

import { argv, env } from 'node:process'

const addressArgIndex = argv.indexOf('--address')
const address = addressArgIndex !== -1 ? argv[addressArgIndex + 1] : undefined
const baseUrl = env.SMOKE_BASE_URL || 'http://localhost:3000'

if (!address) {
  console.error('Usage: npm run smoke:address -- --address "123 Main St, City, ST"')
  process.exit(1)
}

async function hit(url: string, init?: RequestInit) {
  const res = await fetch(url, init)
  const text = await res.text()
  let body: unknown
  try {
    body = JSON.parse(text)
  } catch {
    body = text
  }
  return { status: res.status, body }
}

async function main() {
  console.log(`Testing address: ${address}`)
  console.log(`Base URL: ${baseUrl}`)

const propertyLookup = await hit(
  `${baseUrl}/api/property-lookup?address=${encodeURIComponent(address || '')}`,
)
  console.log('property-lookup GET ->', propertyLookup)

  const validateAddress = await hit(`${baseUrl}/api/validate-address`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ address }),
  })
  console.log('validate-address POST ->', validateAddress)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

