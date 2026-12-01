import { test } from '@japa/runner'
import InferenceService from 'App/Services/InferenceService'

const service = new InferenceService()

const toAnswers = (answers: Record<string, number>) =>
  Object.entries(answers).map(([code, cf]) => ({ symptom_code: code, user_cf: cf }))

test.group('InferenceService', () => {
  test('profil Tabel 3.9', async ({ assert }) => {
    const results = await service.run(
      toAnswers({
        G01: 0.8,
        G02: 0.8,
        G04: 0.6,
        G05: 1,
        G08: 0.6,
        G10: 0.4,
        G15: 1,
        G16: 0.6,
        G17: 0.2,
      }),
      []
    )

    assert.lengthOf(results, 2)
    const [frontend, backend] = results

    assert.equal(frontend.rank, 1)
    assert.equal(frontend.career_code, 'P01')
    assert.equal(frontend.percentage, 83.41)
    assert.deepEqual(
      frontend.fired_rules.map((rule) => rule.code),
      ['R01', 'R02', 'R03']
    )
    assert.deepEqual(frontend.fired_rules[1], {
      code: 'R02',
      description:
        'JIKA Menguasai HTML, CSS, dan JavaScript DAN Berpengalaman membangun antarmuka web MAKA Frontend Developer',
      conditions: [
        { code: 'G05', name: 'Menguasai HTML, CSS, dan JavaScript' },
        { code: 'G16', name: 'Berpengalaman membangun antarmuka web' },
      ],
      career: { code: 'P01', title: 'Frontend Developer' },
      expert_cf: 0.75,
    })
    assert.sameMembers(frontend.to_improve!, ['G08', 'G16'])

    assert.equal(backend.rank, 2)
    assert.equal(backend.career_code, 'P02')
    assert.equal(backend.percentage, 71.53)
    assert.deepEqual(
      backend.fired_rules.map((rule) => rule.code),
      ['R04', 'R05', 'R06']
    )
    assert.notProperty(backend, 'to_improve')
  })

  test('DU-16', async ({ assert }) => {
    const results = await service.run(
      toAnswers({ G09: 0.8, G10: 0.4, G11: 0.8, G12: 0.6, G17: 0.4, G20: 0.8 }),
      []
    )

    assert.lengthOf(results, 2)
    const [devops, backend] = results

    assert.equal(devops.career_code, 'P05')
    assert.equal(devops.combined_cf, 0.7486)
    assert.equal(devops.percentage, 74.86)
    assert.sameMembers(devops.to_improve!, ['G12'])

    assert.equal(backend.career_code, 'P02')
    assert.equal(backend.percentage, 36)
  })

  test('BB-35: riwayat E07 lulus tanpa jawaban G20', async ({ assert }) => {
    const answers = toAnswers({ G11: 0.8 })
    const educations = [{ education_code: 'E07', status: 'graduated' as const }]

    const facts = await service.buildFacts(answers, educations)
    assert.equal(facts.get('G20'), 0.6)
    assert.equal(facts.get('G21'), 1)

    const results = await service.run(answers, educations)
    assert.lengthOf(results, 1)
    assert.equal(results[0].career_code, 'P05')
    assert.equal(results[0].percentage, 57.12)
    assert.deepEqual(
      results[0].fired_rules.map((rule) => rule.code),
      ['R14', 'R21']
    )
  })

  test('jawaban tidak memenuhi rule', async ({ assert }) => {
    assert.deepEqual(await service.run(toAnswers({ G01: 0.6 }), []), [])
  })
})

test.group('InferenceService: pengaruh riwayat pendidikan (Subbab 4.2.2)', () => {
  const answers = toAnswers({ G02: 0.6, G09: 0.8, G11: 0.8, G12: 0.4 })

  test('tanpa riwayat', async ({ assert }) => {
    const results = await service.run(answers, [])

    assert.lengthOf(results, 1)
    assert.equal(results[0].career_code, 'P05')
    assert.equal(results[0].percentage, 22)
  })

  test('E03 lulus', async ({ assert }) => {
    const results = await service.run(answers, [{ education_code: 'E03', status: 'graduated' }])

    assert.deepEqual(
      results.map(({ career_code: code, percentage }) => [code, percentage]),
      [
        ['P05', 50.08],
        ['P02', 33],
      ]
    )
  })

  test('E07 lulus', async ({ assert }) => {
    const results = await service.run(answers, [{ education_code: 'E07', status: 'graduated' }])

    assert.deepEqual(
      results.map(({ career_code: code, percentage }) => [code, percentage]),
      [
        ['P05', 73.91],
        ['P02', 33],
      ]
    )
  })

  test('E07 masih menempuh', async ({ assert }) => {
    const results = await service.run(answers, [{ education_code: 'E07', status: 'ongoing' }])

    assert.equal(results[0].career_code, 'P05')
    assert.equal(results[0].percentage, 43.06)
  })
})
