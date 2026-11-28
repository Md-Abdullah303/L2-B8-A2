import type { Request, RequestHandler, Response } from "express";
import { authService } from "./auth.service";

const signUpUser: RequestHandler = async (req: Request, res: Response) => {
  try {
    const result = await authService.signUpUserIntoDB(req.body);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error?.message || "Validation Failure",
      data: error,
    });
  }
};

export const authController = {
  signUpUser,
};
