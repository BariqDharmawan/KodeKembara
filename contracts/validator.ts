declare module '@ioc:Adonis/Core/Validator' {
  interface Rules {
    uniqueBy(field: string): Rule
    notOneOf(excludedValues: string[]): Rule
    notDerivedOnly(derivedSymptoms: { code: string; name: string }[]): Rule
    ongoingAllowed(graduatedOnlyEducations: { code: string; name: string }[]): Rule
    cfScale(): Rule
    zeroUnlessOngoing(): Rule
  }
}
