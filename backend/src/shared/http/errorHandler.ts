import { AppError } from "../errors/AppError";

interface ErrorResponse {
  error: {
    code: string;
    message: string;
  };
}

interface ErrorHandlerContext {
  error: unknown;
  set: {
    status?: number | string;
  };
}

function isValidationError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "VALIDATION"
  );
}

export function handleHttpError({ error, set }: ErrorHandlerContext): ErrorResponse {
  if (error instanceof AppError) {
    set.status = error.statusCode;

    return {
      error: {
        code: error.code,
        message: error.message,
      },
    };
  }

  if (isValidationError(error)) {
    set.status = 400;

    return {
      error: {
        code: "BAD_REQUEST",
        message: "Request validation failed.",
      },
    };
  }

  console.error(error);
  set.status = 500;

  return {
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred.",
    },
  };
}
