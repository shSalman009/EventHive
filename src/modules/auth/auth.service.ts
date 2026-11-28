import bcrypt from "bcryptjs";
import type { IUser } from "./auth.interface";
import { pool } from "../../config/db";
import jwt from "jsonwebtoken";
import config from "../../config/env";
import { AppError } from "../../utils/appError";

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

// Login user into DB
const loginUserIntoDB = async (payload: {
  email: string;
  password: string;
}) => {
  const { email, password } = payload;

  const user = await pool.query(`SELECT * FROM users WHERE email=$1`, [email]);

  if (user.rowCount === 0) {
    throw new AppError(401, "Invalid email or password");
  }

  const matchPassword = await bcrypt.compare(password, user.rows[0].password);

  if (!matchPassword) {
    throw new AppError(401, "Invalid email or password");
  }

  const jwtPayload = {
    id: user.rows[0].id,
    role: user.rows[0].role,
  };

  const token = jwt.sign(jwtPayload, config.jwt_secret, {
    expiresIn: "7d",
  });

  const { password: _, created_at, updated_at, ...userData } = user.rows[0];

  return { token, user: userData };
};

export const authService = {
  createUserIntoDB,
  loginUserIntoDB,
};
