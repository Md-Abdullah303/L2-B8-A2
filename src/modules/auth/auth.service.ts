import { pool } from "../../config/db";
import { passwordHashHelpers } from "../../utils/passwordHashHelpers";

interface SignupPayload {
  name: string;
  email: string;
  password: string;
  role?: string;
}

const signUpUserIntoDB = async (payload: SignupPayload) => {
  const { name, email, password, role } = payload;

  console.log(payload);

  if (!name || !email || !password) {
    const err = new Error("validation failure");
    err.statusCode = 400;
    throw err;
  }

  const isExists = await pool.query(`SELECT * FROM users WHERE email=$1`, [
    email,
  ]);

  if (isExists.rows[0]) {
    const err = new Error("Email already registered!");
    err.statusCode = 409;
    throw err;
  }

  const hashPassword = await passwordHashHelpers.passwordHash(password);

  // console.log(hashPassword);
  const result = await pool.query(
    `
        INSERT INTO users (name, email, password, role)
        VALUES ($1, $2, $3, $4)   RETURNING *
        `,
    [name, email, hashPassword, role ?? "attendee"],
  );
  // console.log("result:", result.rows[0]);

  return result.rows[0];
};

export const authService = {
  signUpUserIntoDB,
};
