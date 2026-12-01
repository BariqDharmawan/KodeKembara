declare module '@ioc:Adonis/Core/Validator' {
  interface Rules {
    uniqueBy(field: string): Rule
    notOneOf(excludedValues: string[]): Rule
    ongoingAllowed(graduatedOnlyCodes: string[]): Rule
    cfScale(): Rule
    zeroUnlessOngoing(): Rule
  }
}
