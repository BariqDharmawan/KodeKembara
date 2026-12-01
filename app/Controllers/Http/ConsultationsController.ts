import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Database from '@ioc:Adonis/Lucid/Database'
import Career from 'App/Models/Career'
import Consultation from 'App/Models/Consultation'
import ConsultationAnswer from 'App/Models/ConsultationAnswer'
import ConsultationEducation from 'App/Models/ConsultationEducation'
import ConsultationResult from 'App/Models/ConsultationResult'
import Education from 'App/Models/Education'
import Symptom from 'App/Models/Symptom'
import InferenceService from 'App/Services/InferenceService'
import ConsultationStoreValidator from 'App/Validators/ConsultationStoreValidator'
import crypto from 'node:crypto'

const NO_RESULT_MESSAGE = 'Jawaban belum cukup untuk memberikan rekomendasi karir'

const serializeSummary = (consultation: Consultation) => ({
  consultation_id: consultation.id,
  created_at: consultation.createdAt,
  results: consultation.results.map((result) => ({
    rank: result.rankOrder,
    career_code: result.career.code,
    career: result.career.title,
    percentage: result.percentage,
  })),
})

// to_improve is stored as codes only, so names are added when building the response
const addSymptomNames = (codes: string[] | undefined, symptoms: Symptom[]) => {
  const names = new Map(symptoms.map(({ code, name }) => [code, name]))

  return codes?.map((code) => ({ symptom_code: code, symptom_name: names.get(code) ?? null }))
}

export default class ConsultationsController {
  public async index() {
    const consultations = await Consultation.query()
      .preload('user')
      .preload('results', (query) => query.preload('career').orderBy('rank_order'))
      .orderBy('created_at', 'desc')

    return {
      data: consultations.map((consultation) => ({
        ...serializeSummary(consultation),
        user: consultation.user
          ? { name: consultation.user.name, email: consultation.user.email }
          : null,
      })),
    }
  }

  public async mine({ auth }: HttpContextContract) {
    const consultations = await Consultation.query()
      .where('userId', auth.user!.id)
      .preload('results', (query) => query.preload('career').orderBy('rank_order'))
      .orderBy('created_at', 'desc')

    return { data: consultations.map(serializeSummary) }
  }

  public async save({ auth, params, response }: HttpContextContract) {
    const userId = auth.user!.id

    // Claiming in a single query keeps concurrent saves from overwriting the owner
    await Consultation.query().where('id', params.id).whereNull('userId').update({ userId })

    const consultation = await Consultation.findOrFail(params.id)

    if (consultation.userId !== userId) {
      return response.conflict({ message: 'Konsultasi sudah tersimpan di akun lain' })
    }

    return { consultation_id: consultation.id, saved: true }
  }

  public async store({ auth, request, response }: HttpContextContract) {
    const symptoms = await Symptom.all()
    const educations = await Education.all()
    const payload = await request.validate(new ConsultationStoreValidator(symptoms, educations))
    const selectedEducations = payload.educations ?? []

    const inference = new InferenceService()
    const facts = await inference.buildFacts(payload.answers, selectedEducations)
    const results = await inference.run(payload.answers, selectedEducations)

    const careers = await Career.all()
    const symptomIds = new Map(symptoms.map(({ code, id }) => [code, id]))
    const educationIds = new Map(educations.map(({ code, id }) => [code, id]))
    const careerIds = new Map(careers.map(({ code, id }) => [code, id]))
    const consultationId = crypto.randomUUID()

    await Database.transaction(async (client) => {
      await Consultation.create({ id: consultationId, userId: auth.user?.id ?? null }, { client })

      await ConsultationAnswer.createMany(
        [...facts].map(([code, userCf]) => ({
          id: crypto.randomUUID(),
          consultationId,
          symptomId: symptomIds.get(code)!,
          userCf,
        })),
        { client }
      )

      await ConsultationEducation.createMany(
        selectedEducations.map(({ education_code: code, status }) => ({
          id: crypto.randomUUID(),
          consultationId,
          educationId: educationIds.get(code)!,
          status,
        })),
        { client }
      )

      await ConsultationResult.createMany(
        results.map((result) => ({
          id: crypto.randomUUID(),
          consultationId,
          careerId: careerIds.get(result.career_code)!,
          combinedCf: result.combined_cf,
          percentage: result.percentage,
          rankOrder: result.rank,
          explanation: { fired_rules: result.fired_rules, to_improve: result.to_improve },
        })),
        { client }
      )
    })

    return response.status(results.length > 0 ? 201 : 200).send({
      consultation_id: consultationId,
      results: results.map((result) => ({
        ...result,
        to_improve: addSymptomNames(result.to_improve, symptoms),
      })),
      message: results.length > 0 ? null : NO_RESULT_MESSAGE,
    })
  }

  public async show({ params }: HttpContextContract) {
    const consultation = await Consultation.query()
      .where('id', params.id)
      .preload('results', (query) => query.preload('career').orderBy('rank_order'))
      .preload('answers', (query) => query.preload('symptom'))
      .preload('educations', (query) => query.preload('education'))
      .firstOrFail()

    return {
      consultation_id: consultation.id,
      results: consultation.results.map((result) => ({
        rank: result.rankOrder,
        career_code: result.career.code,
        career: result.career.title,
        combined_cf: result.combinedCf,
        percentage: result.percentage,
        fired_rules: result.explanation.fired_rules,
        to_improve: addSymptomNames(
          result.explanation.to_improve,
          consultation.answers.map(({ symptom }) => symptom)
        ),
      })),
      message: consultation.results.length > 0 ? null : NO_RESULT_MESSAGE,
      answers: consultation.answers
        .map(({ symptom, userCf }) => ({
          symptom_code: symptom.code,
          symptom_name: symptom.name,
          user_cf: userCf,
        }))
        .sort((a, b) => a.symptom_code.localeCompare(b.symptom_code)),
      educations: consultation.educations
        .map(({ education, status }) => ({ education_code: education.code, status }))
        .sort((a, b) => a.education_code.localeCompare(b.education_code)),
      saved: consultation.userId !== null,
    }
  }
}
