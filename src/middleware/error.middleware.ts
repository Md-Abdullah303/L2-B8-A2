import type { NextFunction, Request, Response } from "express";

const globalErrorHandler = async (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const errorStatusCode = err?.statusCode ?? 500;
  const errorMessage = err?.message ?? "Invalid Server Error";
  const errorDetails = err;

  res.status(errorStatusCode).json({
    success: false,
    message: errorMessage,
    data: errorDetails,
  });
};

export default globalErrorHandler;
