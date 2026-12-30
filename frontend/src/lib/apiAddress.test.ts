import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiAddress } from './apiAddress'

describe('apiAddress', () => {
  it.each([
    ['https://api.quiree.in'],
    ['https://api.quiree.in/'],
    ['https://api.quiree.in/api'],
    ['https://api.quiree.in/api/'],
    [' https://api.quiree.in '],
  ])('%s gives one "/api"', (value) => {
    expect(apiAddress(value)).toEqual({ origin: 'https://api.quiree.in', baseUrl: 'https://api.quiree.in/api' })
  })

  it.each([[undefined], [''], ['/api'], ['/']])('%s stays on the address of the website', (value) => {
    expect(apiAddress(value)).toEqual({ origin: '', baseUrl: '/api' })
  })
})

describe('with VITE_API_URL set', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  async function load() {
    vi.stubEnv('VITE_API_URL', 'https://api.quiree.in')
    vi.resetModules()
    const { api } = await import('../api/client')
    const endpoints = await import('../api/endpoints')
    const sent: string[] = []
    api.defaults.adapter = async (request) => {
      sent.push(`${request.method} ${api.getUri(request)}`)
      return { data: {}, status: 200, statusText: 'OK', headers: {}, config: request }
    }
    return { ...endpoints, sent }
  }

  it('sends every sign-in request to the API address', async () => {
    const { authApi, sent } = await load()
    await authApi.login('a@b.c', 'x')
    await authApi.register({} as never)
    await authApi.google('t')
    await authApi.forgotPassword('a@b.c')
    await authApi.resetPassword('a@b.c', 't', 'x')
    await authApi.me()
    await authApi.changePassword('x', 'y')
    await authApi.logout()
    expect(sent).toEqual([
      'post https://api.quiree.in/api/auth/login',
      'post https://api.quiree.in/api/auth/register',
      'post https://api.quiree.in/api/auth/google',
      'post https://api.quiree.in/api/auth/forgot-password',
      'post https://api.quiree.in/api/auth/reset-password',
      'get https://api.quiree.in/api/auth/me',
      'post https://api.quiree.in/api/auth/change-password',
      'post https://api.quiree.in/api/auth/logout',
    ])
  })

  it('builds links and photo addresses on the API address too', async () => {
    const { publicApi } = await load()
    const { assetUrl } = await import('./url')
    expect(publicApi.vcardUrl('harish')).toBe('https://api.quiree.in/api/public/harish/vcard')
    expect(assetUrl('/uploads/a.jpg')).toBe('https://api.quiree.in/uploads/a.jpg')
    expect(assetUrl('https://other.example/a.jpg')).toBe('https://other.example/a.jpg')
  })
})
