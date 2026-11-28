import bcrypt from "bcryptjs";

const passwordHash = async (rowPassword: string) => {
  return await bcrypt.hash(rowPassword, 9);
};

export const passwordHashHelpers = {
  passwordHash,
};
