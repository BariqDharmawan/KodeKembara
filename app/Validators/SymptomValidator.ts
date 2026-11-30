import { rules, schema } from '@ioc:Adonis/Core/Validator'

export default class SymptomValidator {
  constructor(private ignoredId: string = '') {}

  public schema = schema.create({
    code: schema.string({ trim: true }, [
      rules.maxLength(5),
      rules.unique({ table: 'symptoms', column: 'code', whereNot: { id: this.ignoredId } }),
    ]),
    name: schema.string({ trim: true }, [rules.maxLength(150)]),
    category: schema.enum(['interest', 'skill', 'experience', 'education'] as const),
    derived_only: schema.boolean.optional(),
  })

  public messages = {
    'string': 'Data harus berupa teks',
    'code.required': 'Kode gejala wajib diisi',
    'code.maxLength': 'Kode gejala maksimal 5 karakter',
    'code.unique': 'Kode gejala sudah digunakan',
    'name.required': 'Nama gejala wajib diisi',
    'name.maxLength': 'Nama gejala maksimal 150 karakter',
    'category.required': 'Kategori gejala wajib diisi',
    'category.enum': 'Kategori gejala tidak valid',
    'derived_only.boolean': 'Nilai derived_only harus berupa boolean',
  }
}
