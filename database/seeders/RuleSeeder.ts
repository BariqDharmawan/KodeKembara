import BaseSeeder from '@ioc:Adonis/Lucid/Seeder'
import Career from 'App/Models/Career'
import Rule from 'App/Models/Rule'
import Symptom from 'App/Models/Symptom'
import crypto from 'node:crypto'

const RULES = [
  { code: 'R01', symptoms: ['G01', 'G05', 'G08'], career: 'P01', expertCf: 0.8 },
  { code: 'R02', symptoms: ['G05', 'G16'], career: 'P01', expertCf: 0.75 },
  { code: 'R03', symptoms: ['G01', 'G16'], career: 'P01', expertCf: 0.7 },
  { code: 'R04', symptoms: ['G02', 'G04', 'G10'], career: 'P02', expertCf: 0.95 },
  { code: 'R05', symptoms: ['G10', 'G17'], career: 'P02', expertCf: 0.9 },
  { code: 'R06', symptoms: ['G02', 'G15'], career: 'P02', expertCf: 0.55 },
  { code: 'R07', symptoms: ['G06', 'G13'], career: 'P03', expertCf: 0.95 },
  { code: 'R08', symptoms: ['G13', 'G18'], career: 'P03', expertCf: 0.9 },
  { code: 'R09', symptoms: ['G06', 'G10'], career: 'P03', expertCf: 0.5 },
  { code: 'R10', symptoms: ['G03', 'G07'], career: 'P04', expertCf: 0.9 },
  { code: 'R11', symptoms: ['G07', 'G14'], career: 'P04', expertCf: 0.95 },
  { code: 'R12', symptoms: ['G14', 'G19'], career: 'P04', expertCf: 0.8 },
  { code: 'R13', symptoms: ['G09', 'G11', 'G12'], career: 'P05', expertCf: 0.55 },
  { code: 'R14', symptoms: ['G11', 'G20'], career: 'P05', expertCf: 0.55 },
  { code: 'R15', symptoms: ['G12', 'G20'], career: 'P05', expertCf: 0.55 },
  { code: 'R16', symptoms: ['G21', 'G05'], career: 'P01', expertCf: 0.45 },
  { code: 'R17', symptoms: ['G21', 'G10'], career: 'P02', expertCf: 0.45 },
  { code: 'R18', symptoms: ['G21', 'G13'], career: 'P03', expertCf: 0.45 },
  { code: 'R19', symptoms: ['G21', 'G14'], career: 'P04', expertCf: 0.45 },
  { code: 'R20', symptoms: ['G21', 'G19'], career: 'P04', expertCf: 0.45 },
  { code: 'R21', symptoms: ['G21', 'G11'], career: 'P05', expertCf: 0.45 },
]

export default class extends BaseSeeder {
  public async run() {
    const careers = await Career.all()
    const symptoms = await Symptom.all()
    const careerIds = new Map(careers.map(({ code, id }) => [code, id]))
    const symptomIds = new Map(symptoms.map(({ code, id }) => [code, id]))

    for (const { code, symptoms: symptomCodes, career, expertCf } of RULES) {
      const rule = await Rule.create({
        id: crypto.randomUUID(),
        code,
        careerId: careerIds.get(career)!,
        expertCf,
      })

      // rule_symptoms.id has no default, so each pivot row needs its own UUID
      await rule
        .related('symptoms')
        .attach(
          Object.fromEntries(
            symptomCodes.map((symptomCode) => [
              symptomIds.get(symptomCode)!,
              { id: crypto.randomUUID() },
            ])
          )
        )
    }
  }
}
