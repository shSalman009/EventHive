import { pool } from "../../config/db";
import { AppError } from "../../utils/appError";

const createBookingIntoDB = async (
  attendeeId: number,
  payload: { event_id: number; tickets_booked: number },
) => {
  const { event_id, tickets_booked } = payload;

  const eventResult = await pool.query(`SELECT * FROM events WHERE id = $1`, [
    event_id,
  ]);

  if (eventResult.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }

  const event = eventResult.rows[0];

  if (event.organizer_id === attendeeId) {
    throw new AppError(403, "Organizers cannot book their own events");
  }

  if (new Date(event.date) <= new Date()) {
    throw new AppError(400, "Event date has already passed");
  }

  if (event.available_seats < tickets_booked) {
    throw new AppError(400, "Insufficient available seats for this event");
  }

  const totalPrice = (Number(event.price) * tickets_booked).toFixed(2);

  // Updating
  const updatedEventResult = await pool.query(
    `UPDATE events
       SET 
       available_seats = available_seats - $1, 
       updated_at = NOW()
       WHERE id = $2`,
    [tickets_booked, event_id],
  );

  if (updatedEventResult.rowCount === 0) {
    throw new AppError(500, "Failed to update event available seats");
  }

  const bookingResult = await pool.query(
    `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
       VALUES ($1, $2, $3, $4, 'confirmed')
       RETURNING *`,
    [event_id, attendeeId, tickets_booked, totalPrice],
  );

  return bookingResult.rows[0];
};

export const bookingService = {
  createBookingIntoDB,
};
