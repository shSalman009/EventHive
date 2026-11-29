import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import config from "../config/env";
import { pool } from "../config/db";
import type { TUserRole } from "../types/user.types";
import { AppError } from "../utils/appError";

const auth = (...roles: TUserRole[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader) {
        throw new AppError(401, "Missing authorization token");
      }

      const parts = authHeader.trim().split(" ");
      const p1 = parts[0];
      const p2 = parts[1];

      const token =
        parts.length === 2 &&
        p1 !== undefined &&
        p1.toLowerCase() === "bearer" &&
        p2 !== undefined
          ? p2
          : parts.length === 1 && p1 !== undefined
            ? p1
            : undefined;

      if (!token) {
        throw new AppError(401, "Invalid authorization token format");
      }

      let decode: JwtPayload;
      try {
        decode = jwt.verify(token, config.jwt_secret) as JwtPayload;
      } catch {
        throw new AppError(401, "Invalid or expired token");
      }

      const result = await pool.query(`SELECT * FROM users WHERE id=$1`, [
        decode.id,
      ]);

      const user = result.rows[0];

      if (result.rowCount === 0) {
        throw new AppError(401, "User no longer exists");
      }

      if (roles.length > 0 && !roles.includes(user.role)) {
        throw new AppError(403, "Forbidden: Insufficient permissions");
      }

      req.user = {
        id: user.id,
        role: user.role,
      };

      next();
    } catch (error) {
      next(error);
    }
  };
};

export default auth;
