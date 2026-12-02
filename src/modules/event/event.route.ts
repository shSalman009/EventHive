import { Router } from "express";
import { eventController } from "./event.controller";
import auth from "../../middleware/auth.middleware";
import { USER_ROLE } from "../../types/user.types";
import {
  createEventValidationSchema,
  updateEventValidationSchema,
} from "./event.validation";
import validateRequest from "../../middleware/validate.middleware";

const router = Router();

// Create event
router.post(
  "/",
  auth(USER_ROLE.organizer),
  validateRequest(createEventValidationSchema),
  eventController.createEvent,
);

// Get all events
router.get("/", eventController.getAllEvents);

// Get single event
router.get("/:id", eventController.getSingleEvent);

// Update event
router.patch(
  "/:id",
  auth(USER_ROLE.organizer),
  validateRequest(updateEventValidationSchema),
  eventController.updateEvent,
);

// Delete event
router.delete("/:id", auth(USER_ROLE.organizer), eventController.deleteEvent);

export const eventRoute = router;
