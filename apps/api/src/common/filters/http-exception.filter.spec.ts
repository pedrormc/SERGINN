import { ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common'
import { HttpExceptionFilter } from './http-exception.filter'

function makeHost(url = '/any'): { host: ArgumentsHost; response: { status: jest.Mock; json: jest.Mock } } {
  const json = jest.fn()
  const status = jest.fn().mockReturnValue({ json })
  const host = {
    switchToHttp: () => ({
      getResponse: () => ({ status, json }),
      getRequest: () => ({ url }),
    }),
  } as unknown as ArgumentsHost
  return { host, response: { status, json } }
}

describe('HttpExceptionFilter', () => {
  const filter = new HttpExceptionFilter()
  const originalEnv = process.env.NODE_ENV

  afterEach(() => {
    process.env.NODE_ENV = originalEnv
  })

  it('serializa HttpException com mensagem string', () => {
    const { host, response } = makeHost('/api/v1/foo')
    filter.catch(new HttpException('Algo errado', HttpStatus.BAD_REQUEST), host)
    expect(response.status).toHaveBeenCalledWith(400)
    const payload = response.json.mock.calls[0][0]
    expect(payload.statusCode).toBe(400)
    expect(payload.message).toBe('Algo errado')
    expect(payload.path).toBe('/api/v1/foo')
    expect(typeof payload.timestamp).toBe('string')
  })

  it('serializa HttpException com body objeto', () => {
    const { host, response } = makeHost()
    filter.catch(
      new HttpException({ message: ['campo1 inválido'], error: 'Bad Request' }, HttpStatus.BAD_REQUEST),
      host,
    )
    const payload = response.json.mock.calls[0][0]
    expect(payload.message).toEqual(['campo1 inválido'])
    expect(payload.error).toBe('Bad Request')
  })

  it('retorna 500 para erro não-HttpException', () => {
    const { host, response } = makeHost()
    filter.catch(new Error('boom'), host)
    expect(response.status).toHaveBeenCalledWith(500)
    const payload = response.json.mock.calls[0][0]
    expect(payload.statusCode).toBe(500)
    expect(payload.message).toBe('Internal server error')
  })

  it('esconde stack em produção', () => {
    process.env.NODE_ENV = 'production'
    const { host, response } = makeHost()
    filter.catch(new Error('boom'), host)
    const payload = response.json.mock.calls[0][0]
    expect(payload.stack).toBeUndefined()
  })

  it('inclui stack fora de produção', () => {
    process.env.NODE_ENV = 'development'
    const { host, response } = makeHost()
    filter.catch(new Error('boom'), host)
    const payload = response.json.mock.calls[0][0]
    expect(typeof payload.stack).toBe('string')
  })

  it('lida com exception desconhecida (não-Error)', () => {
    const { host, response } = makeHost()
    filter.catch('string exception', host)
    expect(response.status).toHaveBeenCalledWith(500)
    const payload = response.json.mock.calls[0][0]
    expect(payload.statusCode).toBe(500)
  })
})
