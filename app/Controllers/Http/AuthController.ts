import Hash from '@ioc:Adonis/Core/Hash'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import User from 'App/Models/User'
import LoginValidator from 'App/Validators/LoginValidator'
import RegisterValidator from 'App/Validators/RegisterValidator'
import crypto from 'node:crypto'

const INVALID_CREDENTIAL_CODES = ['E_INVALID_AUTH_UID', 'E_INVALID_AUTH_PASSWORD']

export default class AuthController {
  public async register({ request, response }: HttpContextContract) {
    const { name, email, password } = await request.validate(RegisterValidator)

    const user = await User.create({
      id: crypto.randomUUID(),
      name,
      email,
      password: await Hash.make(password),
      role: 'user',
    })

    return response.created(user)
  }

  public async login({ auth, request, response }: HttpContextContract) {
    const { email, password } = await request.validate(LoginValidator)

    try {
      return await auth.use('api').attempt(email, password, { expiresIn: '1 days' })
    } catch (error) {
      if (INVALID_CREDENTIAL_CODES.includes((error as { code: string }).code)) {
        return response.unauthorized({ message: 'Email atau kata sandi salah' })
      }

      throw error
    }
  }
}
