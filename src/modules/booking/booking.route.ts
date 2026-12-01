import { Router } from "express";
import auth from "../../middleware/auth.middleware";
import { bookingController } from "./booking.controller";
import { USER_ROLE } from "../../types/user.types";
import { createBookingValidationSchema } from "./booking.validation";
import validateRequest from "../../middleware/validate.middleware";

const router = Router();

// Create booking routes
router.post(
  "/",
  auth(USER_ROLE.attendee, USER_ROLE.organizer),
  validateRequest(createBookingValidationSchema),
  bookingController.createBooking,
);

// Get user bookings
router.get(
  "/",
  auth(USER_ROLE.attendee, USER_ROLE.organizer),
  bookingController.getUserBookings,
);

// Cancel booking
router.delete(
  "/:id/cancel",
  auth(USER_ROLE.attendee, USER_ROLE.organizer),
  bookingController.cancelBooking,
);

export const bookingRoute = router;
