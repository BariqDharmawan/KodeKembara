import {
  ErrorReporterContract,
  MessagesBagContract,
  ValidationException,
} from '@ioc:Adonis/Core/Validator'

interface FieldError {
  field: string
  message: string
}

interface ErrorResponse {
  message?: string
  errors: FieldError[]
}

export default class JsonErrorReporter implements ErrorReporterContract<ErrorResponse> {
  public hasErrors = false

  protected errors: FieldError[] = []

  constructor(
    private messages: MessagesBagContract,
    private bail: boolean
  ) {}

  public report(
    pointer: string,
    rule: string,
    message: string,
    arrayExpressionPointer?: string,
    args?: any
  ) {
    this.hasErrors = true
    this.errors.push({
      field: pointer,
      message: this.messages.get(pointer, rule, message, arrayExpressionPointer, args),
    })

    if (this.bail) {
      throw this.toError()
    }
  }

  public toError() {
    return new ValidationException(false, this.toJSON())
  }

  public toJSON(): ErrorResponse {
    return { message: this.errors[0].message, errors: this.errors }
  }
}
