import { pool } from "../../config/db";
import type { EventBodyPayload } from "./event.interface";

const createEventIntoDB = async (id: string, payload: EventBodyPayload) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  const organizer_id = id;

  if (
    !title ||
    !description ||
    !category ||
    !date ||
    !location ||
    !total_seats ||
    total_seats <= 0 ||
    price < 0 ||
    price === undefined ||
    !organizer_id
  ) {
    const err = new Error("Validation failure");
    err.statusCode = 400;
    throw err;
  }

  const result = await pool.query(
    `
    INSERT INTO events (
        title,
        description,
        category,
        date,
        location,
        total_seats,
        available_seats,
        price,
        organizer_id
        
    ) VALUES ($1,$2,$3,$4,$5,$6,$6,$7,$8) RETURNING *
    `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizer_id,
    ],
  );

  return result.rows[0];
};

const getAllEventFromDB = async (query: any) => {
  const { search } = query;
  let sql = `SELECT * FROM events ORDER BY created_at DESC`;
  let params: any[] = [];

  if (search) {
    sql = `SELECT * FROM events WHERE title ILIKE $1 OR description ILIKE $1`;
    params = [`%${search}%`];
  }

  const result = await pool.query(sql, params);

  return result.rows;
};

const getSingleEventFromDB = async (id: string) => {
  const result = await pool.query(
    `
        SELECT
        e.id,
        e.title,
        e.description,
        e.category,
        e.date,
        e.location,
        e.total_seats,
        e.available_seats,
        e.price,
        e.organizer_id,
        json_build_object(
            'id', u.id,
            'name', u.name,
            'email', u.email
        ) AS organizer,
        e.created_at,
        e.updated_at
        
        
        FROM events e
        INNER JOIN users u ON e.organizer_id = u.id
        WHERE e.id=$1


        `,
    [id],
  );

  if (result.rowCount === 0) {
    const error = new Error("Event not found!");
    error.statusCode = 404;
    throw error;
  }

  return result.rows[0];
};

export const eventService = {
  createEventIntoDB,
  getAllEventFromDB,
  getSingleEventFromDB,
};
