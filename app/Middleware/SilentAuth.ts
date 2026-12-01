import { AuthenticationException } from '@adonisjs/auth/build/standalone'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

/**
 * Lets guests through, but rejects requests that send an invalid token.
 */
export default class SilentAuthMiddleware {
  public async handle({ auth, request }: HttpContextContract, next: () => Promise<void>) {
    // request.header() treats an empty header as missing, so read the raw headers
    const hasAuthorization = request.headers().authorization !== undefined

    if (hasAuthorization && !(await auth.check())) {
      throw new AuthenticationException('Token tidak valid', '', auth.name)
    }

    await next()
  }
}
