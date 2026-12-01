import JsonErrorReporter from './JsonErrorReporter'

export default class ErrorsOnlyReporter extends JsonErrorReporter {
  public toJSON() {
    return { errors: this.errors }
  }
}
