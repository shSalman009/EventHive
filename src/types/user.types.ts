export type TUserRole = "attendee" | "organizer";

export const USER_ROLE = {
  attendee: "attendee",
  organizer: "organizer",
} as const;
