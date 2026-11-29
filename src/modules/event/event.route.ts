import { Router } from "express";
import { eventController } from "./event.controller";
import auth from "../../middleware/auth.middleware";
import { USER_ROLE } from "../../types/user.types";
import { createEventValidationSchema } from "./event.validation";
import validateRequest from "../../middleware/validate.middleware";

const router = Router();

router.post(
  "/",
  auth(USER_ROLE.organizer),
  validateRequest(createEventValidationSchema),
  eventController.createEvent,
);

export const eventRoute = router;
