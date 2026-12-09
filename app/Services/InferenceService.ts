import Education from 'App/Models/Education'
import Rule from 'App/Models/Rule'

interface AnswerInput {
  symptom_code: string
  user_cf: number
}

interface EducationInput {
  education_code: string
  status: 'graduated' | 'ongoing'
}

export interface FiredRule {
  code: string
  description: string
  conditions: { code: string; name: string }[]
  career: { code: string; title: string }
  expert_cf: number
}

interface InferenceResult {
  rank: number
  career_code: string
  career: string
  combined_cf: number
  percentage: number
  fired_rules: FiredRule[]
  to_improve?: string[]
}

const IMPROVEMENT_THRESHOLD = 0.8

export default class InferenceService {
  public async buildFacts(
    answers: AnswerInput[],
    educations: EducationInput[]
  ): Promise<Map<string, number>> {
    // Workplace: hanya gejala dengan CF user > 0 yang menjadi fakta
    const facts = new Map<string, number>()

    for (const answer of answers) {
      if (answer.user_cf > 0) {
        facts.set(answer.symptom_code, answer.user_cf)
      }
    }

    if (educations.length === 0) {
      return facts
    }

    // Riwayat pendidikan: CF user gejala pendidikan = nilai terbesar dari jawaban dan riwayat (Subbab 3.3.3)
    const educationRows = await Education.query()
      .whereIn(
        'code',
        educations.map((education) => education.education_code)
      )
      .preload('educationSymptoms', (query) => query.preload('symptom'))
    const educationByCode = new Map(educationRows.map((row) => [row.code, row]))

    for (const { education_code: educationCode, status } of educations) {
      const mappings = educationByCode.get(educationCode)?.educationSymptoms ?? []

      for (const mapping of mappings) {
        const code = mapping.symptom.code
        const educationCf = status === 'graduated' ? mapping.cfGraduated : mapping.cfOngoing

        if (educationCf > 0) {
          facts.set(code, Math.max(facts.get(code) ?? 0, educationCf))
        }
      }
    }

    return facts
  }

  public async run(
    answers: AnswerInput[],
    educations: EducationInput[]
  ): Promise<InferenceResult[]> {
    const facts = await this.buildFacts(answers, educations)
    const rules = await Rule.query().preload('career').preload('symptoms').orderBy('code')

    // Forward Chaining: rule terpenuhi bila seluruh gejala pada IF ada di fakta
    const matchedRules = rules
      .map((rule) => ({
        rule,
        conditions: rule.symptoms
          .map(({ code, name }) => ({ code, name }))
          .sort((a, b) => a.code.localeCompare(b.code)),
      }))
      .filter(
        ({ conditions }) => conditions.length > 0 && conditions.every(({ code }) => facts.has(code))
      )

    const careers = new Map<string, { title: string; cf: number; firedRules: FiredRule[] }>()

    // Certainty Factor: hitung CF setiap rule terpenuhi, lalu gabungkan per karir
    for (const { rule, conditions } of matchedRules) {
      const premiseCf = Math.min(...conditions.map(({ code }) => facts.get(code)!)) // Persamaan 3.1
      const ruleCf = premiseCf * rule.expertCf // Persamaan 2.2

      const career = careers.get(rule.career.code) ?? {
        title: rule.career.title,
        cf: 0,
        firedRules: [],
      }
      career.cf = career.cf + ruleCf * (1 - career.cf) // Persamaan 2.3
      career.firedRules.push({
        code: rule.code,
        description: `JIKA ${conditions.map(({ name }) => name).join(' DAN ')} MAKA ${career.title}`,
        conditions,
        career: { code: rule.career.code, title: career.title },
        expert_cf: rule.expertCf,
      })
      careers.set(rule.career.code, career)
    }

    return [...careers.entries()]
      .sort(([codeA, a], [codeB, b]) => b.cf - a.cf || codeA.localeCompare(codeB)) // CF sama: urut kode karir
      .map(([careerCode, { title, cf, firedRules }], index) => ({
        rank: index + 1,
        career_code: careerCode,
        career: title,
        combined_cf: Number(cf.toFixed(4)),
        percentage: Number((cf * 100).toFixed(2)), // Persamaan 3.2
        fired_rules: firedRules,
        ...(index === 0 && { to_improve: this.findSymptomsToImprove(firedRules, facts) }),
      }))
  }

  // Fasilitas penjelasan: gejala karir teratas dengan CF user di bawah 0,8
  private findSymptomsToImprove(firedRules: FiredRule[], facts: Map<string, number>): string[] {
    const codes = new Set(firedRules.flatMap((rule) => rule.conditions.map(({ code }) => code)))

    return [...codes].filter((code) => facts.get(code)! < IMPROVEMENT_THRESHOLD)
  }
}
