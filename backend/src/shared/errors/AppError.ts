export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;

  public constructor(message: string, statusCode: number, code: string) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
  }

  public static notFound(message: string): AppError {
    return new AppError(message, 404, "NOT_FOUND");
  }

  public static badRequest(message: string): AppError {
    return new AppError(message, 400, "BAD_REQUEST");
  }

  public static conflict(message: string): AppError {
    return new AppError(message, 409, "CONFLICT");
  }
}
