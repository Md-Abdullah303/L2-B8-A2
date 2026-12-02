import { pool } from "../../config/db";
import { AppError } from "../../middleware/error.middleware";
import { jwtHelpers } from "../../utils/jwtHelpres";
import { passwordHashHelpers } from "../../utils/passwordHashHelpers";
import type { LoginPayload, SignupPayload } from "./auth.interface";

const signUpUserIntoDB = async (payload: SignupPayload) => {
  const allowedKay = ["name", "email", "password", "role"];

  if (!payload || typeof payload !== "object") {
    throw new AppError(400, "Validation Failure", [
      { field: "User signup", message: "Request body is required" },
    ]);
  }

  const receivedKey = Object.keys(payload);

  const hasExtraKey = receivedKey.some((key) => !allowedKay.includes(key));
  if (hasExtraKey) {
    throw new AppError(400, "Validation failure", [
      {
        field: "User signup",
        message: "Only name, email, password and role are accepted",
      },
    ]);
  }

  const { name, email, password, role } = payload;

  if (
    !name ||
    !email ||
    !password ||
    (role !== "attendee" && role !== "organizer" && role !== undefined)
  ) {
    throw new AppError(400, "validation failure", [
      {
        field: "User signup",
        message:
          "Validation Failure, name,email,password and role(optional) required",
      },
    ]);
  }

  if (typeof name !== "string" || name.length < 3) {
    throw new AppError(400, "Validation Failure", [
      {
        field: "User signup",
        message: "Must be proved name as string and minimum 3 letter",
      },
    ]);
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email)) {
    throw new AppError(400, "Validation Failure", [
      {
        field: "User signup",
        message: "Email : must be proved a valid email",
      },
    ]);
  }

  if (typeof password !== "string" || password.length < 4) {
    throw new AppError(400, "Validation Failure", [
      {
        field: "User signup",
        message: "Minimum password length 4 letter",
      },
    ]);
  }

  const isExists = await pool.query(`SELECT * FROM users WHERE email=$1`, [
    email,
  ]);

  if (isExists.rows[0] || isExists.rowCount === 1) {
    throw new AppError(409, "Email already registered!");
  }

  const hashPassword = await passwordHashHelpers.passwordHash(password);

  const result = await pool.query(
    `
        INSERT INTO users (name, email, password, role)
        VALUES ($1, $2, $3, $4) 
        RETURNING id, name, email, role, created_at, updated_at
        `,
    [name, email, hashPassword, role ?? "attendee"],
  );

  return result.rows[0];
};

const loginUserIntoDB = async (payload: LoginPayload) => {
  const allowedKay = ["email", "password"];

  if (!payload || typeof payload !== "object") {
    throw new AppError(400, "Validation Failure", [
      {
        field: "Login User",
        message: "Body was empty",
      },
    ]);
  }

  const receivedKey = Object.keys(payload);

  const hasExtraKey = receivedKey.some((key) => !allowedKay.includes(key));
  if (hasExtraKey) {
    throw new AppError(400, "Validation failure", [
      {
        field: "User login",
        message: "Only email, password are accepted",
      },
    ]);
  }

  const { email, password } = payload;

  //Validation Errors
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email)) {
    throw new AppError(400, "Validation Failure", [
      {
        field: "User login",
        message: "Email : must be proved a valid email",
      },
    ]);
  }

  if (typeof password !== "string" || password.length < 4) {
    throw new AppError(400, "Validation Failure", [
      {
        field: "User login",
        message: "Minimum password length 4 letter",
      },
    ]);
  }

  const result = await pool.query(`SELECT * FROM users WHERE email=$1`, [
    email,
  ]);

  // Invalid email , password
  if (result.rowCount === 0) {
    throw new AppError(401, "Invalid email or password!");
  }
  const passwordVerify = await passwordHashHelpers.verifyPassword(
    password,
    result.rows[0].password,
  );
  if (!passwordVerify) {
    throw new AppError(401, "Invalid email or password!");
  }

  // generate Token
  const jwtPayload = {
    id: result.rows[0].id,
    role: result.rows[0].role,
  };
  const token = await jwtHelpers.generateToken(jwtPayload);

  const { id, name, email: resEmail, role } = result.rows[0];
  return { token: token, user: { id, name, email: resEmail, role } };
};

export const authService = {
  signUpUserIntoDB,
  loginUserIntoDB,
};
