import BaseSeeder from '@ioc:Adonis/Lucid/Seeder'
import Education from 'App/Models/Education'
import EducationSymptom from 'App/Models/EducationSymptom'
import Symptom from 'App/Models/Symptom'
import crypto from 'node:crypto'

const EDUCATION_SYMPTOMS = [
  { education: 'E03', symptom: 'G15', cfGraduated: 0.6, cfOngoing: 0 },
  { education: 'E03', symptom: 'G21', cfGraduated: 1, cfOngoing: 0 },
  { education: 'E05', symptom: 'G15', cfGraduated: 0.6, cfOngoing: 0 },
  { education: 'E05', symptom: 'G20', cfGraduated: 0.6, cfOngoing: 0 },
  { education: 'E05', symptom: 'G21', cfGraduated: 1, cfOngoing: 0.6 },
  { education: 'E06', symptom: 'G15', cfGraduated: 0.6, cfOngoing: 0 },
  { education: 'E06', symptom: 'G20', cfGraduated: 0.6, cfOngoing: 0 },
  { education: 'E06', symptom: 'G21', cfGraduated: 1, cfOngoing: 0.6 },
  { education: 'E07', symptom: 'G15', cfGraduated: 0.6, cfOngoing: 0 },
  { education: 'E07', symptom: 'G20', cfGraduated: 0.6, cfOngoing: 0 },
  { education: 'E07', symptom: 'G21', cfGraduated: 1, cfOngoing: 0.6 },
]

export default class extends BaseSeeder {
  public async run() {
    const educations = await Education.all()
    const symptoms = await Symptom.all()
    const educationIds = new Map(educations.map(({ code, id }) => [code, id]))
    const symptomIds = new Map(symptoms.map(({ code, id }) => [code, id]))

    await EducationSymptom.createMany(
      EDUCATION_SYMPTOMS.map(({ education, symptom, cfGraduated, cfOngoing }) => ({
        id: crypto.randomUUID(),
        educationId: educationIds.get(education)!,
        symptomId: symptomIds.get(symptom)!,
        cfGraduated,
        cfOngoing,
      }))
    )
  }
}
