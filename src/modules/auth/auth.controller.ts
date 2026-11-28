import type { NextFunction, Request, RequestHandler, Response } from "express";
import { authService } from "./auth.service";

const signUpUser: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await authService.signUpUserIntoDB(req.body);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: result,
    });
  } catch (error: any) {
    next(error);
  }
};

export const authController = {
  signUpUser,
};
