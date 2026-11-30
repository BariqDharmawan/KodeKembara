declare module '@ioc:Adonis/Core/Validator' {
  interface Rules {
    uniqueBy(field: string): Rule
    notDerived(derivedCodes: string[]): Rule
    ongoingAllowed(graduatedOnlyCodes: string[]): Rule
  }
}
