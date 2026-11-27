import bcrypt from "bcryptjs";
import type { IUser } from "./auth.interface";
import { pool } from "../../config/db";

// Create user into DB
const createUserIntoDB = async (payload: IUser) => {
  const { name, email, password, role } = payload;

  const hashPassword = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `INSERT INTO users (name,email,password,role) VALUES
    ($1,$2,$3,COALESCE($4,'attendee')) RETURNING * `,
    [name, email, hashPassword, role ?? null],
  );

  delete result.rows[0].password;
  return result;
};

export const authService = {
  createUserIntoDB,
};
