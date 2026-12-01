import { rules, schema } from '@ioc:Adonis/Core/Validator'

export default class RegisterValidator {
  public schema = schema.create({
    name: schema.string({ trim: true }, [rules.maxLength(100)]),
    email: schema.string({ trim: true }, [
      rules.email(),
      rules.maxLength(150),
      rules.unique({ table: 'users', column: 'email' }),
    ]),
    password: schema.string([rules.minLength(8)]),
  })

  public messages = {
    'string': 'Data harus berupa teks',
    'name.required': 'Nama wajib diisi',
    'name.maxLength': 'Nama maksimal 100 karakter',
    'email.required': 'Email wajib diisi',
    'email.email': 'Format email tidak valid',
    'email.maxLength': 'Email maksimal 150 karakter',
    'email.unique': 'Email sudah digunakan',
    'password.required': 'Kata sandi wajib diisi',
    'password.minLength': 'Kata sandi minimal 8 karakter',
  }
}
