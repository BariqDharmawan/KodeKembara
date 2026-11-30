import { rules, schema } from '@ioc:Adonis/Core/Validator'
import Symptom from 'App/Models/Symptom'

export default class EducationValidator {
  constructor(
    private symptoms: Symptom[],
    private ignoredId: string = ''
  ) {}

  private nonEducationCodes = this.symptoms
    .filter((symptom) => symptom.category !== 'education')
    .map((symptom) => symptom.code)

  public schema = schema.create({
    code: schema.string({ trim: true }, [
      rules.maxLength(5),
      rules.unique({ table: 'educations', column: 'code', whereNot: { id: this.ignoredId } }),
    ]),
    name: schema.string({ trim: true }, [rules.maxLength(100)]),
    allows_ongoing: schema.boolean(),
    // Only PUT has params.id; requiring symptoms there avoids wiping mappings by omission
    symptoms: schema.array
      .optional([rules.requiredIfExists('/params.id'), rules.uniqueBy('symptom_code')])
      .members(
        schema.object().members({
          symptom_code: schema.enum(
            this.symptoms.map((symptom) => symptom.code),
            [rules.notOneOf(this.nonEducationCodes)]
          ),
          cf_graduated: schema.number([rules.cfScale()]),
          cf_ongoing: schema.number([rules.cfScale(), rules.zeroUnlessOngoing()]),
        })
      ),
  })

  public messages = {
    'string': 'Data harus berupa teks',
    'code.required': 'Kode riwayat pendidikan wajib diisi',
    'code.maxLength': 'Kode riwayat pendidikan maksimal 5 karakter',
    'code.unique': 'Kode riwayat pendidikan sudah digunakan',
    'name.required': 'Nama riwayat pendidikan wajib diisi',
    'name.maxLength': 'Nama riwayat pendidikan maksimal 100 karakter',
    'allows_ongoing.required': 'Nilai allows_ongoing wajib diisi',
    'allows_ongoing.boolean': 'Nilai allows_ongoing harus berupa boolean',
    'symptoms.requiredIfExists': 'Pemetaan gejala wajib dikirim',
    'symptoms.array': 'Format pemetaan gejala tidak valid',
    'symptoms.uniqueBy': 'Kode gejala tidak boleh dikirim lebih dari sekali',
    'symptoms.*.required': 'Format pemetaan gejala tidak valid',
    'symptoms.*.object': 'Format pemetaan gejala tidak valid',
    'symptoms.*.symptom_code.required': 'Kode gejala wajib diisi',
    'symptoms.*.symptom_code.enum': 'Kode gejala tidak dikenali',
    'symptoms.*.symptom_code.notOneOf': 'Gejala bukan kategori pendidikan',
    'symptoms.*.cf_graduated.required': 'Nilai CF tidak sesuai skala',
    'symptoms.*.cf_graduated.number': 'Nilai CF tidak sesuai skala',
    'symptoms.*.cf_graduated.cfScale': 'Nilai CF tidak sesuai skala',
    'symptoms.*.cf_ongoing.required': 'Nilai CF tidak sesuai skala',
    'symptoms.*.cf_ongoing.number': 'Nilai CF tidak sesuai skala',
    'symptoms.*.cf_ongoing.cfScale': 'Nilai CF tidak sesuai skala',
    'symptoms.*.cf_ongoing.zeroUnlessOngoing': 'Nilai CF sedang ditempuh harus 0 untuk riwayat ini',
  }
}
