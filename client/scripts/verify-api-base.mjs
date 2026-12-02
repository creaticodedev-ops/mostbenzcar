/**
 * API base resolution must not special-case another agency's domain.
 * Offline: node scripts/verify-api-base.mjs
 */
import assert from 'node:assert/strict'
import { resolveApiBaseUrl } from '../src/utils/apiBase.js'

const unrelated = resolveApiBaseUrl({
  hostname: 'example.com',
  origin: 'https://example.com',
  envUrl: 'https://api.example.com',
  isDev: false,
})
assert.equal(unrelated, 'https://api.example.com')

const dev = resolveApiBaseUrl({
  hostname: 'localhost',
  origin: 'http://localhost:5173',
  envUrl: '',
  isDev: true,
})
assert.equal(dev, '')

const fallback = resolveApiBaseUrl({
  hostname: 'localhost',
  origin: 'http://localhost:5173',
  envUrl: '',
  isDev: false,
})
assert.equal(fallback, 'http://localhost:5173')

console.log('verify-api-base: ok')
