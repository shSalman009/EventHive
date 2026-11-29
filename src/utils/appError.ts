export interface IValidationError {
  field?: string | undefined;
  message: string;
}

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly errors?: IValidationError[] | undefined;

  constructor(
    statusCode: number,
    message: string,
    errors?: IValidationError[],
  ) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.errors = errors;
  }
}
