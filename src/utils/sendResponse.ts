import type { Response } from "express";

type TResponse<T> = {
  statusCode: number;
  success: boolean;
  message: string;
  data?: T | null;
  errors?: any;
};

const sendResponse = <T>(res: Response, payload: TResponse<T>) => {
  if (payload.success) {
    res.status(payload.statusCode).json({
      success: true,
      message: payload.message,
      data: payload.data ?? null,
    });
    return;
  }

  res.status(payload.statusCode).json({
    success: false,
    message: payload.message,
    errors: payload.errors,
  });
};

export default sendResponse;
