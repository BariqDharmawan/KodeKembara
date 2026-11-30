import { validator } from '@ioc:Adonis/Core/Validator'
import JsonErrorReporter from 'App/Validators/Reporters/JsonErrorReporter'

// request.validate() picks its reporter through the negotiator, not the "reporter" option
validator.negotiator(() => JsonErrorReporter)

validator.rule('uniqueBy', (items, [field], options) => {
  if (!Array.isArray(items)) {
    return
  }

  const values = items.map((item) => item?.[field]).filter((value) => value !== undefined)

  if (new Set(values).size !== values.length) {
    options.errorReporter.report(
      options.pointer,
      'uniqueBy',
      'uniqueBy validation failed',
      options.arrayExpressionPointer
    )
  }
})

validator.rule('notDerived', (code, [derivedCodes], options) => {
  if (derivedCodes.includes(code)) {
    options.errorReporter.report(
      options.pointer,
      'notDerived',
      'notDerived validation failed',
      options.arrayExpressionPointer
    )
  }
})

validator.rule('ongoingAllowed', (status, [graduatedOnlyCodes], options) => {
  if (status === 'ongoing' && graduatedOnlyCodes.includes(options.tip.education_code)) {
    options.errorReporter.report(
      options.pointer,
      'ongoingAllowed',
      'ongoingAllowed validation failed',
      options.arrayExpressionPointer
    )
  }
})
