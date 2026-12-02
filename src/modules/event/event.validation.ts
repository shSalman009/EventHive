import { z } from "zod";

export const createEventValidationSchema = z.object({
  title: z
    .string({ message: "Title is required" })
    .trim()
    .min(1, "Title cannot be empty"),
  description: z
    .string({ message: "Description is required" })
    .trim()
    .min(1, "Description cannot be empty"),
  category: z
    .string({ message: "Category is required" })
    .trim()
    .min(1, "Category cannot be empty"),
  date: z
    .string({ message: "Date is required" })
    .refine((val) => !Number.isNaN(Date.parse(val)), "Invalid ISO date format"),
  location: z
    .string({ message: "Location is required" })
    .trim()
    .min(1, "Location cannot be empty"),
  total_seats: z
    .number({ message: "Total seats must be a number" })
    .int("Total seats must be an integer")
    .positive("Total seats must be greater than 0"),
  price: z
    .number({ message: "Price must be a number" })
    .nonnegative("Price must be 0 or greater"),
});

export const updateEventValidationSchema =
  createEventValidationSchema.partial();
