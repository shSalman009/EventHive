import { z } from "zod";

export const createBookingValidationSchema = z.object({
  event_id: z
    .number({ message: "event_id is required" })
    .int("event_id must be an integer")
    .positive("event_id must be positive"),
  tickets_booked: z
    .number({ message: "tickets_booked is required" })
    .int("tickets_booked must be an integer")
    .min(1, "Must be at least 1"),
});
