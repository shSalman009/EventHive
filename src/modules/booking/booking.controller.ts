import type { Request, Response } from "express";
import { AppError } from "../../utils/appError";
import sendResponse from "../../utils/sendResponse";
import { bookingService } from "./booking.service";

// Create Booking
const createBooking = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, "Unauthorized access");
  }
  const bookingData = await bookingService.createBookingIntoDB(
    req.user.id,
    req.body,
  );
  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Tickets booked successfully",
    data: bookingData,
  });
};

// Get user bookings
const getUserBookings = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, "Unauthorized access");
  }

  const bookings = await bookingService.getUserBookingsFromDB(req.user.id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Bookings retrieved successfully",
    data: bookings,
  });
};

export const bookingController = {
  createBooking,
  getUserBookings,
};
