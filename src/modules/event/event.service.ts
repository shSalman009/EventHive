import { pool } from "../../config/db";
import { AppError } from "../../utils/appError";
import type { IEvent } from "./event.interface";

// Create Event
const createEventIntoDB = async (payload: IEvent, organizer_id: string) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  const result = await pool.query(
    `INSERT INTO events (title, description, category, date, location, total_seats, available_seats, price, organizer_id) VALUES
    ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING * `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      total_seats,
      price,
      organizer_id,
    ],
  );

  return result;
};

// Get all events
const getAllEventsFromDB = async (search?: string) => {
  const trimmedSearch = search?.trim();

  if (trimmedSearch) {
    const pattern = `%${trimmedSearch}%`;
    const result = await pool.query(
      `SELECT * FROM events
       WHERE title ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC, id DESC`,
      [pattern],
    );
    return result.rows;
  }

  const result = await pool.query(
    `SELECT * FROM events
     ORDER BY created_at DESC, id DESC`,
  );

  return result.rows;
};

// Get single event
const getSingleEventFromDB = async (id: string) => {
  const result = await pool.query(`SELECT * FROM events WHERE id=$1`, [id]);

  if (result.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }
  const event = result.rows[0];

  const organizer = await pool.query(
    `SELECT id, name, email FROM users WHERE id = $1`,
    [event.organizer_id],
  );

  return {
    ...event,
    organizer: organizer.rows[0],
  };
};

// Update Event
const updateEventInDB = async (
  eventId: string,
  organizerId: string,
  payload: Partial<IEvent>,
) => {
  if (payload && Object.keys(payload).length === 0) {
    throw new AppError(
      400,
      "At least one field is required to update the event",
    );
  }

  const { title, description, category, date, location, total_seats, price } =
    payload;

  const eventResult = await pool.query(`SELECT * FROM events WHERE id = $1`, [
    eventId,
  ]);

  if (eventResult.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }

  const event = eventResult.rows[0];

  if (event.organizer_id !== organizerId) {
    throw new AppError(403, "Forbidden: You can only update your own events");
  }

  let calculatedAvailableSeats: number = event.available_seats;

  if (payload.total_seats !== undefined) {
    const soldSeatsResult = await pool.query(
      `SELECT COALESCE(SUM(tickets_booked), 0) AS sold_seats
       FROM bookings
       WHERE event_id = $1 AND status = 'confirmed'`,
      [eventId],
    );

    const soldSeats = Number(soldSeatsResult.rows[0].sold_seats);
    calculatedAvailableSeats = payload.total_seats - soldSeats;

    if (calculatedAvailableSeats < 0) {
      throw new AppError(
        400,
        `Cannot update total_seats to ${payload.total_seats}. Already confirmed tickets: ${soldSeats}`,
      );
    }
  }

  const updateResult = await pool.query(
    `UPDATE events SET
      title = COALESCE($1, title),
      description = COALESCE($2, description),
      category = COALESCE($3, category),
      date = COALESCE($4, date),
      location = COALESCE($5, location),
      total_seats = COALESCE($6, total_seats),
      available_seats = $7,
      price = COALESCE($8, price),
      updated_at = NOW()
    WHERE id = $9
    RETURNING *`,
    [
      title ?? null,
      description ?? null,
      category ?? null,
      date ?? null,
      location ?? null,
      total_seats ?? null,
      calculatedAvailableSeats,
      price ?? null,
      eventId,
    ],
  );

  return updateResult.rows[0];
};

// Delete Event
const deleteEventFromDB = async (eventId: string, organizerId: string) => {
  const eventResult = await pool.query(`SELECT * FROM events WHERE id = $1`, [
    eventId,
  ]);

  if (eventResult.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }

  const event = eventResult.rows[0];

  if (event.organizer_id !== organizerId) {
    throw new AppError(403, "Forbidden: You can only delete your own events");
  }

  const confirmedBookingsResult = await pool.query(
    `SELECT * FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'`,
    [eventId],
  );

  if (
    confirmedBookingsResult.rowCount &&
    confirmedBookingsResult.rowCount > 0
  ) {
    throw new AppError(
      400,
      "The event has confirmed bookings and cannot be deleted",
    );
  }

  await pool.query(`DELETE FROM events WHERE id = $1`, [eventId]);
};

export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateEventInDB,
  deleteEventFromDB,
};
