import { rules, schema } from '@ioc:Adonis/Core/Validator'
import Career from 'App/Models/Career'
import Symptom from 'App/Models/Symptom'

export default class RuleValidator {
  constructor(
    private careers: Career[],
    private symptoms: Symptom[],
    private ignoredId: string = ''
  ) {}

  public schema = schema.create({
    code: schema.string({ trim: true }, [
      rules.maxLength(5),
      rules.unique({ table: 'rules', column: 'code', whereNot: { id: this.ignoredId } }),
    ]),
    career_code: schema.enum(this.careers.map((career) => career.code)),
    // expert_cf is DECIMAL(3,2), so anything smaller could be stored as 0
    expert_cf: schema.number([rules.range(0.01, 1)]),
    symptoms: schema
      .array([rules.minLength(1), rules.distinct('*')])
      .members(schema.enum(this.symptoms.map((symptom) => symptom.code))),
  })

  public messages = {
    'string': 'Data harus berupa teks',
    'code.required': 'Kode rule wajib diisi',
    'code.maxLength': 'Kode rule maksimal 5 karakter',
    'code.unique': 'Kode rule sudah digunakan',
    'career_code.required': 'Kode karir wajib diisi',
    'career_code.enum': 'Kode karir tidak dikenali',
    'expert_cf.required': 'Nilai CF pakar tidak valid',
    'expert_cf.number': 'Nilai CF pakar tidak valid',
    'expert_cf.range': 'Nilai CF pakar tidak valid',
    'symptoms.required': 'Kondisi rule wajib diisi',
    'symptoms.array': 'Kondisi rule wajib diisi',
    'symptoms.minLength': 'Kondisi rule wajib diisi',
    'symptoms.distinct': 'Kode gejala tidak boleh dikirim lebih dari sekali',
    'symptoms.*.required': 'Kode gejala wajib diisi',
    'symptoms.*.enum': 'Kode gejala tidak dikenali',
  }
}
