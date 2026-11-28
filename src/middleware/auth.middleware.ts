// verify the token and send user in req
// verify the Roles

import type { NextFunction, Request, Response } from "express";
import { jwtHelpers } from "../utils/jwtHelpres";
import type { JwtPayload } from "jsonwebtoken";
import { userInfo } from "node:os";

const verifyToken = async (req: Request, res: Response, next: NextFunction) => {
  const authorization = req.headers.authorization;
  //   console.log(req.headers);

  if (!authorization) {
    const err = new Error("Missing token");
    err.statusCode = 401;
    throw err;
  }

  const token = authorization.split(" ")[1] ?? authorization;
  const decode = await jwtHelpers.verifyToken(token);

  if (!decode) {
    const err = new Error("Invalid token");
    err.statusCode = 401;
    throw err;
  }

  req.user = decode as JwtPayload;
  //   console.log(req.user);

  next();
};

const verifyRoles = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      const error = new Error("Forbidden! ");
      error.statusCode = 403;
      throw error;
    }

    next();
  };
};

export const authMiddleware = {
  verifyToken,
  verifyRoles,
};
