import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

function resposta(dados: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: vi.fn(async () => dados),
  } as unknown as Response
}

beforeEach(() => {
  vi.resetModules()
  vi.stubEnv('VITE_USE_REMOTE_API', 'true')
  vi.stubGlobal('fetch', vi.fn())
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('ColaboradoresService | integração API remota sem fallback silencioso', () => {
  it('lista colaboradores via /api/colaboradores quando VITE_USE_REMOTE_API=true', async () => {
    const payload = { data: [{ id: 'c-1', nome: 'Maria' }], total: 1, page: 1, totalPages: 1 }
    const { AuthApi } = await import('./auth.service')
    vi.spyOn(AuthApi, 'requisicaoAutenticada').mockResolvedValueOnce(resposta(payload))

    const { ColaboradoresService } = await import('./colaboradores.service')
    const res = await ColaboradoresService.getColaboradores({ search: 'Maria' })

    expect(res).toEqual(payload)
    expect(AuthApi.requisicaoAutenticada).toHaveBeenCalledWith('/api/colaboradores?search=Maria', {})
  })

  it('propaga erro 403 sem cair em fallback localStorage', async () => {
    const { AuthApi } = await import('./auth.service')
    vi.spyOn(AuthApi, 'requisicaoAutenticada').mockResolvedValueOnce(
      resposta({ message: 'Acesso negado.' }, 403),
    )

    const { ColaboradoresService } = await import('./colaboradores.service')
    await expect(ColaboradoresService.getColaboradores()).rejects.toThrow('Acesso negado.')
  })

  it('envia afastamento para PATCH /api/colaboradores/:id/afastamento', async () => {
    const { AuthApi } = await import('./auth.service')
    const spy = vi
      .spyOn(AuthApi, 'requisicaoAutenticada')
      .mockResolvedValueOnce(resposta({ id: 'c-1', status: 'Afastado' }))

    const { ColaboradoresService } = await import('./colaboradores.service')
    const res = await ColaboradoresService.afastarColaborador('c-1', 'Licença médica', 'Afastado')

    expect(res.status).toBe('Afastado')
    expect(spy).toHaveBeenCalledWith(
      '/api/colaboradores/c-1/afastamento',
      expect.objectContaining({ method: 'PATCH' }),
    )
  })
})
