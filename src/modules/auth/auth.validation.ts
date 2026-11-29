import { z } from "zod";
import { USER_ROLE } from "../../types/user.types";

export const signupValidationSchema = z.object({
  name: z
    .string({ message: "Name is required" })
    .trim()
    .min(1, "Name cannot be empty"),
  email: z
    .string({ message: "Email is required" })
    .trim()
    .email("Invalid email address"),
  password: z
    .string({ message: "Password is required" })
    .min(4, "Password must be at least 4 characters"),
  role: z.enum([USER_ROLE.attendee, USER_ROLE.organizer], {
    message: "Role must be attendee or organizer",
  }),
});

export const loginValidationSchema = z.object({
  email: z
    .string({ message: "Email is required" })
    .trim()
    .email("Invalid email address"),
  password: z
    .string({ message: "Password is required" })
    .min(1, "Password is required"),
});
