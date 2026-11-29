import { pool } from "../../config/db";
import { AppError } from "../../utils/appError";
import type { IEvent } from "./event.interface";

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

export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
};
