import type { NextFunction, Request, Response } from "express";
import sendResponse from "../utils/sendResponse";

const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  console.error(err.stack);

  sendResponse(res, {
    statusCode: 500,
    success: false,
    message: "Internal Server Error",
    errors: err,
  });
};

export default globalErrorHandler;
