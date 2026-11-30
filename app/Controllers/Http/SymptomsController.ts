import Symptom from 'App/Models/Symptom'
import { ANSWER_OPTIONS } from 'Config/constant'

export default class SymptomsController {
  public async index() {
    const symptoms = await Symptom.query().orderBy('code')

    return {
      data: symptoms.map((symptom) =>
        symptom.serialize({ fields: ['code', 'name', 'category', 'derived_only'] })
      ),
      answer_options: ANSWER_OPTIONS,
    }
  }
}
