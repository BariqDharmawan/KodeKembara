import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Database, { TransactionClientContract } from '@ioc:Adonis/Lucid/Database'
import Career from 'App/Models/Career'
import Rule from 'App/Models/Rule'
import Symptom from 'App/Models/Symptom'
import RuleValidator from 'App/Validators/RuleValidator'
import crypto from 'node:crypto'

const serializeRule = (rule: Rule) => ({
  id: rule.id,
  code: rule.code,
  career_code: rule.career.code,
  career: rule.career.title,
  expert_cf: rule.expertCf,
  symptoms: rule.symptoms.map((symptom) => symptom.code).sort(),
})

export default class RulesController {
  public async index() {
    const rules = await Rule.query().preload('career').preload('symptoms').orderBy('code')

    return { data: rules.map(serializeRule) }
  }

  public async show({ params }: HttpContextContract) {
    return this.findSerialized(params.id)
  }

  public async store({ request, response }: HttpContextContract) {
    const { attributes, symptomIds } = await this.validatePayload(request)
    const id = crypto.randomUUID()

    await Database.transaction(async (client) => {
      const rule = await Rule.create({ id, ...attributes }, { client })
      await this.attachSymptoms(rule, symptomIds, client)
    })

    const rule = await this.findWithRelations(id)

    return response.created({
      ...serializeRule(rule),
      symptoms: rule.symptoms
        .map(({ code, name }) => ({ symptom_code: code, symptom_name: name }))
        .sort((a, b) => a.symptom_code.localeCompare(b.symptom_code)),
    })
  }

  public async update({ params, request }: HttpContextContract) {
    const rule = await Rule.findOrFail(params.id)
    const { attributes, symptomIds } = await this.validatePayload(request, rule.id)

    await Database.transaction(async (client) => {
      await rule.useTransaction(client).merge(attributes).save()
      await rule.related('symptoms').detach([], client)
      await this.attachSymptoms(rule, symptomIds, client)
    })

    return this.findSerialized(rule.id)
  }

  public async destroy({ params }: HttpContextContract) {
    const rule = await Rule.findOrFail(params.id)

    await Database.transaction(async (client) => {
      await rule.useTransaction(client).delete()
    })

    return { message: 'Rule berhasil dihapus' }
  }

  private async findSerialized(id: string) {
    return serializeRule(await this.findWithRelations(id))
  }

  private findWithRelations(id: string) {
    return Rule.query().where('id', id).preload('career').preload('symptoms').firstOrFail()
  }

  private async validatePayload(request: HttpContextContract['request'], ignoredId?: string) {
    const careers = await Career.all()
    const symptoms = await Symptom.all()
    const payload = await request.validate(new RuleValidator(careers, symptoms, ignoredId))

    return {
      attributes: {
        code: payload.code,
        careerId: careers.find((career) => career.code === payload.career_code)!.id,
        expertCf: payload.expert_cf,
      },
      symptomIds: symptoms
        .filter((symptom) => payload.symptoms.includes(symptom.code))
        .map((symptom) => symptom.id),
    }
  }

  private async attachSymptoms(
    rule: Rule,
    symptomIds: string[],
    client: TransactionClientContract
  ) {
    // rule_symptoms.id has no default, so each pivot row needs its own UUID
    const pivotRows = Object.fromEntries(
      symptomIds.map((symptomId) => [symptomId, { id: crypto.randomUUID() }])
    )

    await rule.related('symptoms').attach(pivotRows, client)
  }
}
