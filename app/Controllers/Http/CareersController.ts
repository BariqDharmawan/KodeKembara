import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Career from 'App/Models/Career'
import ConsultationResult from 'App/Models/ConsultationResult'
import Rule from 'App/Models/Rule'
import CareerValidator from 'App/Validators/CareerValidator'
import crypto from 'node:crypto'

const serializeCareer = ({ id, code, title, description }: Career) => ({
  id,
  code,
  title,
  description,
})

export default class CareersController {
  public async index() {
    const careers = await Career.query().orderBy('code')

    return { data: careers.map(serializeCareer) }
  }

  public async show({ params }: HttpContextContract) {
    return serializeCareer(await Career.findOrFail(params.id))
  }

  public async store({ request, response }: HttpContextContract) {
    const { code, title, description } = await request.validate(new CareerValidator())

    const career = await Career.create({
      id: crypto.randomUUID(),
      code,
      title,
      description: description ?? null,
    })

    return response.created(serializeCareer(career))
  }

  public async update({ params, request }: HttpContextContract) {
    const career = await Career.findOrFail(params.id)
    const { code, title, description } = await request.validate(new CareerValidator(career.id))

    await career.merge({ code, title, description: description ?? null }).save()

    return serializeCareer(career)
  }

  public async destroy({ params, response }: HttpContextContract) {
    const career = await Career.findOrFail(params.id)

    if (await Rule.findBy('careerId', career.id)) {
      return response.conflict({
        message: 'Karir masih dipakai rule sehingga tidak dapat dihapus',
      })
    }

    if (await ConsultationResult.findBy('careerId', career.id)) {
      return response.conflict({
        message: 'Karir sudah dipakai hasil konsultasi sehingga tidak dapat dihapus',
      })
    }

    await career.delete()

    return { message: 'Karir berhasil dihapus' }
  }
}
