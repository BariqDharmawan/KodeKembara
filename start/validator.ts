import { ValidationRuntimeOptions, validator } from '@ioc:Adonis/Core/Validator'
import JsonErrorReporter from 'App/Validators/Reporters/JsonErrorReporter'
import { CF_SCALE } from 'Config/constant'

// request.validate() picks its reporter through the negotiator, not the "reporter" option
validator.negotiator(() => JsonErrorReporter)

const report = (
  rule: string,
  { errorReporter, pointer, arrayExpressionPointer }: ValidationRuntimeOptions,
  args?: Record<string, string>
) => errorReporter.report(pointer, rule, `${rule} validation failed`, arrayExpressionPointer, args)

validator.rule('uniqueBy', (items, [field], options) => {
  if (!Array.isArray(items)) {
    return
  }

  const values = items.map((item) => item?.[field]).filter((value) => value !== undefined)

  if (new Set(values).size !== values.length) {
    report('uniqueBy', options)
  }
})

validator.rule('notOneOf', (value, [excludedValues], options) => {
  if (excludedValues.includes(value)) {
    report('notOneOf', options)
  }
})

validator.rule('notDerivedOnly', (value, [derivedSymptoms], options) => {
  const symptom = derivedSymptoms.find(({ code }: { code: string }) => code === value)

  if (symptom) {
    report('notDerivedOnly', options, { code: symptom.code, name: symptom.name })
  }
})

validator.rule('ongoingAllowed', (status, [graduatedOnlyEducations], options) => {
  const education = graduatedOnlyEducations.find(
    ({ code }: { code: string }) => code === options.tip.education_code
  )

  if (status === 'ongoing' && education) {
    report('ongoingAllowed', options, { code: education.code, name: education.name })
  }
})

validator.rule('cfScale', (value, _, options) => {
  if (typeof value === 'number' && !CF_SCALE.includes(value)) {
    report('cfScale', options)
  }
})

validator.rule('zeroUnlessOngoing', (value, _, options) => {
  // "root" holds the raw body, so multipart booleans are still strings here
  const disallowsOngoing = [false, 0, '0', 'false', 'off'].includes(options.root.allows_ongoing)

  if (disallowsOngoing && typeof value === 'number' && value !== 0) {
    report('zeroUnlessOngoing', options)
  }
})
