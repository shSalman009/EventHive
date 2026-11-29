import type { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import { eventService } from "./event.service";
import { AppError } from "../../utils/appError";

// Create Event
const createEvent = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, "Unauthorized access");
  }
  const result = await eventService.createEventIntoDB(req.body, req.user.id);
  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Event created successfully",
    data: result.rows[0],
  });
};

export const eventController = {
  createEvent,
};
