import { pool } from "../../config/db";
import { jwtHelpers } from "../../utils/jwtHelpres";
import { passwordHashHelpers } from "../../utils/passwordHashHelpers";
import type { LoginPayload, SignupPayload } from "./auth.interface";

const signUpUserIntoDB = async (payload: SignupPayload) => {
  const { name, email, password, role } = payload;

  if (
    !name ||
    !email ||
    !password ||
    (role !== "attendee" && role !== "organizer" && role !== undefined)
  ) {
    const err = new Error("validation failure");
    err.statusCode = 400;
    throw err;
  }

  const isExists = await pool.query(`SELECT * FROM users WHERE email=$1`, [
    email,
  ]);

  if (isExists.rows[0] || isExists.rowCount === 1) {
    const err = new Error("Email already registered!");
    err.statusCode = 409;
    throw err;
  }

  const hashPassword = await passwordHashHelpers.passwordHash(password);

  const result = await pool.query(
    `
        INSERT INTO users (name, email, password, role)
        VALUES ($1, $2, $3, $4)   RETURNING *
        `,
    [name, email, hashPassword, role ?? "attendee"],
  );

  delete result.rows[0].password;
  return result.rows[0];
};

const loginUserIntoDB = async (payload: LoginPayload) => {
  const { email, password } = payload;

  //Validation Errors
  if (!email || !password) {
    const error = new Error("Validation Failure");
    error.statusCode = 400;
    throw error;
  }

  const result = await pool.query(`SELECT * FROM users WHERE email=$1`, [
    email,
  ]);

  // Invalid email , password
  if (result.rowCount === 0) {
    const error = new Error("Invalid email or password!");
    error.statusCode = 401;
    throw error;
  }
  const passwordVerify = await passwordHashHelpers.verifyPassword(
    password,
    result.rows[0].password,
  );
  if (!passwordVerify) {
    const error = new Error("Invalid email or password!");
    error.statusCode = 401;
    throw error;
  }

  // generate Token
  const jwtPayload = {
    id: result.rows[0].id,
    role: result.rows[0].role,
  };
  const token = await jwtHelpers.generateToken(jwtPayload);

  delete result.rows[0].password;
  return { token: token, user: result.rows[0] };
};

export const authService = {
  signUpUserIntoDB,
  loginUserIntoDB,
};
