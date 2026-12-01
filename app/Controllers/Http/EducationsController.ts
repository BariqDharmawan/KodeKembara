import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Database from '@ioc:Adonis/Lucid/Database'
import ConsultationEducation from 'App/Models/ConsultationEducation'
import Education from 'App/Models/Education'
import EducationSymptom from 'App/Models/EducationSymptom'
import Symptom from 'App/Models/Symptom'
import EducationValidator from 'App/Validators/EducationValidator'
import crypto from 'node:crypto'

const serializeEducation = ({ id, code, name, allowsOngoing }: Education) => ({
  id,
  code,
  name,
  allows_ongoing: allowsOngoing,
})

export default class EducationsController {
  public async index() {
    const educations = await Education.query().orderBy('code')

    return { data: educations.map(serializeEducation) }
  }

  public async show({ params }: HttpContextContract) {
    return this.findSerialized(params.id)
  }

  public async store({ request, response }: HttpContextContract) {
    const { attributes, mappings } = await this.validatePayload(request)
    const id = crypto.randomUUID()

    await Database.transaction(async (client) => {
      await Education.create({ id, ...attributes }, { client })
      await EducationSymptom.createMany(
        mappings.map((mapping) => ({ id: crypto.randomUUID(), educationId: id, ...mapping })),
        { client }
      )
    })

    return response.created(await this.findSerialized(id))
  }

  public async update({ params, request }: HttpContextContract) {
    const education = await Education.findOrFail(params.id)
    const { attributes, mappings } = await this.validatePayload(request, education.id)

    await Database.transaction(async (client) => {
      await education.useTransaction(client).merge(attributes).save()
      await EducationSymptom.query({ client }).where('educationId', education.id).delete()
      await EducationSymptom.createMany(
        mappings.map((mapping) => ({
          id: crypto.randomUUID(),
          educationId: education.id,
          ...mapping,
        })),
        { client }
      )
    })

    return this.findSerialized(education.id)
  }

  public async destroy({ params, response }: HttpContextContract) {
    const education = await Education.findOrFail(params.id)

    if (await ConsultationEducation.findBy('educationId', education.id)) {
      return response.conflict({
        message: 'Riwayat pendidikan sudah dipakai konsultasi sehingga tidak dapat dihapus',
      })
    }

    await Database.transaction(async (client) => {
      await education.useTransaction(client).delete()
    })

    return { message: 'Riwayat pendidikan berhasil dihapus' }
  }

  private async findSerialized(id: string) {
    const education = await Education.query()
      .where('id', id)
      .preload('educationSymptoms', (query) => query.preload('symptom'))
      .firstOrFail()

    return {
      ...serializeEducation(education),
      symptoms: education.educationSymptoms
        .map(({ symptom, cfGraduated, cfOngoing }) => ({
          symptom_code: symptom.code,
          cf_graduated: cfGraduated,
          cf_ongoing: cfOngoing,
        }))
        .sort((a, b) => a.symptom_code.localeCompare(b.symptom_code)),
    }
  }

  private async validatePayload(request: HttpContextContract['request'], ignoredId?: string) {
    const symptoms = await Symptom.all()
    const payload = await request.validate(new EducationValidator(symptoms, ignoredId))
    const symptomIds = new Map(symptoms.map(({ code, id }) => [code, id]))

    return {
      attributes: {
        code: payload.code,
        name: payload.name,
        allowsOngoing: payload.allows_ongoing,
      },
      mappings: (payload.symptoms ?? []).map((mapping) => ({
        symptomId: symptomIds.get(mapping.symptom_code)!,
        cfGraduated: mapping.cf_graduated,
        cfOngoing: mapping.cf_ongoing,
      })),
    }
  }
}
