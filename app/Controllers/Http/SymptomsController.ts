import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Database from '@ioc:Adonis/Lucid/Database'
import ConsultationAnswer from 'App/Models/ConsultationAnswer'
import EducationSymptom from 'App/Models/EducationSymptom'
import Symptom from 'App/Models/Symptom'
import SymptomValidator from 'App/Validators/SymptomValidator'
import { ANSWER_OPTIONS } from 'Config/constant'
import crypto from 'node:crypto'

const serializeSymptom = ({ id, code, name, category, derivedOnly }: Symptom) => ({
  id,
  code,
  name,
  category,
  derived_only: derivedOnly,
})

export default class SymptomsController {
  public async index() {
    const symptoms = await Symptom.query().orderBy('code')

    return { data: symptoms.map(serializeSymptom), answer_options: ANSWER_OPTIONS }
  }

  public async store({ request, response }: HttpContextContract) {
    const payload = await request.validate(new SymptomValidator())

    const symptom = await Symptom.create({
      id: crypto.randomUUID(),
      code: payload.code,
      name: payload.name,
      category: payload.category,
      derivedOnly: payload.derived_only ?? false,
    })

    return response.created(serializeSymptom(symptom))
  }

  public async update({ params, request }: HttpContextContract) {
    const symptom = await Symptom.findOrFail(params.id)
    const payload = await request.validate(new SymptomValidator(symptom.id))

    await symptom
      .merge({
        code: payload.code,
        name: payload.name,
        category: payload.category,
        derivedOnly: payload.derived_only ?? false,
      })
      .save()

    return serializeSymptom(symptom)
  }

  public async destroy({ params, response }: HttpContextContract) {
    const symptom = await Symptom.findOrFail(params.id)

    if (await Database.from('rule_symptoms').where('symptom_id', symptom.id).first()) {
      return response.conflict({
        message: 'Gejala masih dipakai rule sehingga tidak dapat dihapus',
      })
    }

    if (await EducationSymptom.findBy('symptomId', symptom.id)) {
      return response.conflict({
        message: 'Gejala masih dipakai pemetaan riwayat pendidikan sehingga tidak dapat dihapus',
      })
    }

    if (await ConsultationAnswer.findBy('symptomId', symptom.id)) {
      return response.conflict({
        message: 'Gejala sudah dipakai konsultasi sehingga tidak dapat dihapus',
      })
    }

    await symptom.delete()

    return { message: 'Gejala berhasil dihapus' }
  }
}
