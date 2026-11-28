import bcrypt from "bcryptjs";

const passwordHash = async (rowPassword: string) => {
  return await bcrypt.hash(rowPassword, 9);
};

const verifyPassword = async (password: string, hashPassword: string) => {
  return await bcrypt.compare(password, hashPassword);
};

export const passwordHashHelpers = {
  passwordHash,
  verifyPassword,
};
