import { rules, schema } from '@ioc:Adonis/Core/Validator'
import Education from 'App/Models/Education'
import Symptom from 'App/Models/Symptom'
import ErrorsOnlyReporter from 'App/Validators/Reporters/ErrorsOnlyReporter'

export default class ConsultationStoreValidator {
  constructor(
    private symptoms: Symptom[],
    private educations: Education[]
  ) {}

  public reporter = ErrorsOnlyReporter

  private derivedSymptoms = this.symptoms.filter((symptom) => symptom.derivedOnly)

  private graduatedOnlyEducations = this.educations.filter((education) => !education.allowsOngoing)

  // Codes are matched in memory because MySQL's collation would accept "g21" as "G21"
  public schema = schema.create({
    answers: schema.array([rules.minLength(1), rules.uniqueBy('symptom_code')]).members(
      schema.object().members({
        symptom_code: schema.enum(
          this.symptoms.map((symptom) => symptom.code),
          [rules.notDerivedOnly(this.derivedSymptoms)]
        ),
        user_cf: schema.number([rules.range(Number.MIN_VALUE, 1)]),
      })
    ),
    educations: schema.array.optional([rules.uniqueBy('education_code')]).members(
      schema.object().members({
        education_code: schema.enum(this.educations.map((education) => education.code)),
        status: schema.enum(['graduated', 'ongoing'] as const, [
          rules.ongoingAllowed(this.graduatedOnlyEducations),
        ]),
      })
    ),
  })

  public messages = {
    'answers.required': 'Jawaban wajib diisi',
    'answers.array': 'Jawaban wajib diisi',
    'answers.minLength': 'Jawaban wajib diisi',
    'answers.uniqueBy': 'Kode gejala tidak boleh dikirim lebih dari sekali',
    'answers.*.required': 'Format jawaban tidak valid',
    'answers.*.object': 'Format jawaban tidak valid',
    'answers.*.symptom_code.required': 'Kode gejala wajib diisi',
    'answers.*.symptom_code.enum': 'Kode gejala tidak dikenali',
    'answers.*.symptom_code.notDerivedOnly':
      'Gejala "{{ options.name }}" ({{ options.code }}) hanya diturunkan dari riwayat pendidikan',
    'answers.*.user_cf.required': 'Nilai CF tidak valid',
    'answers.*.user_cf.number': 'Nilai CF tidak valid',
    'answers.*.user_cf.range': 'Nilai CF tidak valid',
    'educations.array': 'Format riwayat pendidikan tidak valid',
    'educations.uniqueBy': 'Riwayat pendidikan tidak boleh dikirim lebih dari sekali',
    'educations.*.required': 'Format riwayat pendidikan tidak valid',
    'educations.*.object': 'Format riwayat pendidikan tidak valid',
    'educations.*.education_code.required': 'Kode riwayat pendidikan wajib diisi',
    'educations.*.education_code.enum': 'Kode riwayat pendidikan tidak dikenali',
    'educations.*.status.required': 'Status riwayat pendidikan wajib diisi',
    'educations.*.status.enum': 'Status riwayat pendidikan tidak valid',
    'educations.*.status.ongoingAllowed':
      'Status sedang ditempuh tidak berlaku untuk riwayat {{ options.name }} ({{ options.code }})',
  }
}
