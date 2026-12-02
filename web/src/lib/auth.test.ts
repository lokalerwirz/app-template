import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ClientResponseError } from 'pocketbase'
import { pb } from './pb'
import { refreshAuth } from './auth'

// Gültiges (nicht abgelaufenes) JWT-Format, damit authStore.isValid true ist.
function token(): string {
  const b64 = (o: object) => btoa(JSON.stringify(o)).replace(/=+$/, '')
  const exp = Math.floor(Date.now() / 1000) + 3600
  return `${b64({ alg: 'HS256' })}.${b64({ exp, type: 'auth' })}.sig`
}

function fehler(status: number): ClientResponseError {
  return new ClientResponseError({ status, response: {} })
}

describe('refreshAuth', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    pb.authStore.save(token(), { id: 'u1', collectionId: '_pb_users_auth_', collectionName: 'users' })
  })

  it.each([401, 403, 404])('meldet bei Status %i ab', async (status) => {
    vi.spyOn(pb.collection('users'), 'authRefresh').mockRejectedValue(fehler(status))
    await refreshAuth()
    expect(pb.authStore.isValid).toBe(false)
  })

  it('bleibt angemeldet ohne Netz (Status 0)', async () => {
    vi.spyOn(pb.collection('users'), 'authRefresh').mockRejectedValue(fehler(0))
    await refreshAuth()
    expect(pb.authStore.isValid).toBe(true)
  })

  it('bleibt angemeldet bei Serverfehler (500)', async () => {
    vi.spyOn(pb.collection('users'), 'authRefresh').mockRejectedValue(fehler(500))
    await refreshAuth()
    expect(pb.authStore.isValid).toBe(true)
  })
})
