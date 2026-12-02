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

// Get all events
const getAllEvents = async (req: Request, res: Response) => {
  const searchParam = req.query.search;
  const search = typeof searchParam === "string" ? searchParam : undefined;
  const events = await eventService.getAllEventsFromDB(search);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Events retrieved successfully",
    data: events,
  });
};

// Get single event
const getSingleEvent = async (req: Request, res: Response) => {
  const param = req.params.id;
  if (isNaN(Number(param))) {
    throw new AppError(400, "Invalid event ID");
  }
  const { id } = req.params;

  const event = await eventService.getSingleEventFromDB(id as string);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Event retrieved successfully",
    data: event,
  });
};

// Update event
const updateEvent = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, "Unauthorized access");
  }
  const { id } = req.params;

  const updatedEvent = await eventService.updateEventInDB(
    id as string,
    req.user.id,
    req.body || {},
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Event updated successfully",
    data: updatedEvent,
  });
};

// Delete event
const deleteEvent = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, "Unauthorized access");
  }
  const { id } = req.params;

  await eventService.deleteEventFromDB(id as string, req.user.id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Event deleted successfully",
    data: null,
  });
};

export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
