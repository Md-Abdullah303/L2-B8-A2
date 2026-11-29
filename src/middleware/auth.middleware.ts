import type { NextFunction, Request, Response } from "express";
import { jwtHelpers } from "../utils/jwtHelpres";
import type { JwtPayload } from "jsonwebtoken";
import { AppError } from "./error.middleware";

const verifyToken = async (req: Request, res: Response, next: NextFunction) => {
  const authorization = req.headers.authorization;
  //   console.log(req.headers);

  if (!authorization) {
    throw new AppError(401, "Missing token", [
      {
        field: "authorization",
        message: "Authorization token is required",
      },
    ]);
  }

  const token = authorization.split(" ")[1] ?? authorization;

  try {
    const decode = await jwtHelpers.verifyToken(token);
    req.user = decode as JwtPayload;

    next();
  } catch (error) {
    throw new AppError(401, "Invalid token", [
      {
        field: "authorization",
        message: "Authorization token is not valid",
      },
    ]);
  }
};

const verifyRoles = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new AppError(403, "Forbidden!", [
        {
          field: "authentication",
          message: "Forbidden user",
        },
      ]);
    }

    next();
  };
};

export const authMiddleware = {
  verifyToken,
  verifyRoles,
};
