/*
|--------------------------------------------------------------------------
| Http Exception Handler
|--------------------------------------------------------------------------
|
| AdonisJs will forward all exceptions occurred during an HTTP request to
| the following class. You can learn more about exception handling by
| reading docs.
|
| The exception handler extends a base `HttpExceptionHandler` which is not
| mandatory, however it can do lot of heavy lifting to handle the errors
| properly.
|
*/

import Logger from '@ioc:Adonis/Core/Logger'
import HttpExceptionHandler from '@ioc:Adonis/Core/HttpExceptionHandler'
import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { AuthenticationException } from '@adonisjs/auth/build/standalone'

export default class ExceptionHandler extends HttpExceptionHandler {
  constructor() {
    super(Logger)
  }

  public async handle(error: unknown, ctx: HttpContextContract) {
    if (error instanceof AuthenticationException) {
      return ctx.response.unauthorized({ message: error.message })
    }

    const code = (error as { code?: string } | null)?.code

    if (code === 'E_ROW_NOT_FOUND') {
      return ctx.response.notFound({ message: 'Data tidak ditemukan' })
    }

    if (code === 'ER_ROW_IS_REFERENCED' || code === 'ER_ROW_IS_REFERENCED_2') {
      return ctx.response.conflict({
        message: 'Data masih dipakai data lain sehingga tidak dapat dihapus',
      })
    }

    return super.handle(error, ctx)
  }
}
