import type { NextFunction, Request, Response } from "express";

interface errorDetails {
  field: string;
  message: string;
}

export class AppError extends Error {
  constructor(
    public statusCode: number = 500,
    public message: string = "Invalid Server Error",
    public errors?: errorDetails[],
  ) {
    super(message);
  }
}

export const globalErrorHandler = async (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const errorStatusCode = err?.statusCode ?? 500;
  const errorMessage = err?.message ?? "Invalid Server Error";
  // const errorDetails = err;

  res.status(errorStatusCode).json({
    success: false,
    message: errorMessage,
    ...(err?.errors && { errors: err.errors }),
  });
};
