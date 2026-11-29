import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";
import { AppError, type IValidationError } from "../utils/appError";

const validateRequest = (schema: ZodType) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const errors: IValidationError[] = result.error.issues.map((issue) => ({
        field: issue.path.join(".") || undefined,
        message: issue.message,
      }));

      throw new AppError(400, "Validation Error", errors);
    }
    req.body = result.data;
    next();
  };
};

export default validateRequest;
