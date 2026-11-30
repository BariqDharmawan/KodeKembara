import { rules, schema } from '@ioc:Adonis/Core/Validator'

export default class CareerValidator {
  constructor(private ignoredId: string = '') {}

  public schema = schema.create({
    code: schema.string({ trim: true }, [
      rules.maxLength(5),
      rules.unique({ table: 'careers', column: 'code', whereNot: { id: this.ignoredId } }),
    ]),
    title: schema.string({ trim: true }, [rules.maxLength(100)]),
    // Only PUT has params.id; requiring the description there avoids wiping it by omission
    description: schema.string.optional({ trim: true }, [rules.requiredIfExists('/params.id')]),
  })

  public messages = {
    'string': 'Data harus berupa teks',
    'code.required': 'Kode karir wajib diisi',
    'code.maxLength': 'Kode karir maksimal 5 karakter',
    'code.unique': 'Kode karir sudah digunakan',
    'title.required': 'Nama karir wajib diisi',
    'title.maxLength': 'Nama karir maksimal 100 karakter',
    'description.requiredIfExists': 'Deskripsi karir wajib diisi',
  }
}
