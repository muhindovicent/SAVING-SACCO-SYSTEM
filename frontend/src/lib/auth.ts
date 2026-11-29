import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'

function resolveTokenSecret(name: 'ACCESS_TOKEN_SECRET' | 'REFRESH_TOKEN_SECRET', developmentFallback: string): string {
  const configured = process.env[name]

  if (process.env.NODE_ENV === 'production') {
    if (!configured || configured.length < 32) {
      throw new Error(`${name} must be configured with at least 32 characters in production`)
    }
    return configured
  }

  return configured || developmentFallback
}

const ACCESS_SECRET = resolveTokenSecret(
  'ACCESS_TOKEN_SECRET',
  'local-development-access-secret-do-not-use-in-production'
)
const REFRESH_SECRET = resolveTokenSecret(
  'REFRESH_TOKEN_SECRET',
  'local-development-refresh-secret-do-not-use-in-production'
)

if (process.env.NODE_ENV === 'production' && ACCESS_SECRET === REFRESH_SECRET) {
  throw new Error('ACCESS_TOKEN_SECRET and REFRESH_TOKEN_SECRET must be different')
}

export interface TokenPayload {
  userId: string
  email: string
  role: string
  memberNo?: string
}

export function createAccessToken(payload: TokenPayload): string {
  return jwt.sign(payload, ACCESS_SECRET, { expiresIn: '15m', issuer: 'jenga-wealth' })
}

export function createRefreshToken(payload: TokenPayload): string {
  return jwt.sign(payload, REFRESH_SECRET, { expiresIn: '7d', issuer: 'jenga-wealth' })
}

export function verifyAccessToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, ACCESS_SECRET) as TokenPayload
  } catch {
    return null
  }
}

export function verifyRefreshToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, REFRESH_SECRET) as TokenPayload
  } catch {
    return null
  }
}

export function setAuthCookies(accessToken: string, refreshToken: string): void {
  const cookieStore = cookies()
  cookieStore.set('access_token', accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 15 * 60,
  })
  cookieStore.set('refresh_token', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60,
  })
}

export function clearAuthCookies(): void {
  const cookieStore = cookies()
  cookieStore.set('access_token', '', { httpOnly: true, path: '/', maxAge: 0 })
  cookieStore.set('refresh_token', '', { httpOnly: true, path: '/', maxAge: 0 })
}

export function getAccessTokenFromCookies(): string | null {
  const cookieStore = cookies()
  return cookieStore.get('access_token')?.value || null
}

export function getRefreshTokenFromCookies(): string | null {
  const cookieStore = cookies()
  return cookieStore.get('refresh_token')?.value || null
}