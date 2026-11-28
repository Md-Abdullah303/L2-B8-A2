import jwt from "jsonwebtoken";
import config from "../config/env";

const generateToken = async (payload: any) => {
  return jwt.sign(payload, config.jwt_secret as string, {
    // expiresIn: config.jwt_expire_in ,
    expiresIn: "1d",
  });
};

const verifyToken = async (token: string) => {
  return jwt.verify(token, config.jwt_secret as string);
};

export const jwtHelpers = {
  generateToken,
  verifyToken,
};
