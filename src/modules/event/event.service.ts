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

const updatedEventIntoDB = async (
  id: string,
  payload: any,
  reqUserId: number,
) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  if (
    title === "" ||
    description === "" ||
    category === "" ||
    date === "" ||
    location === "" ||
    total_seats === "" ||
    price === "" ||
    total_seats <= 0 ||
    price < 0
  ) {
    const err = new Error("Validation Failure");
    err.statusCode = 400;
    throw err;
  }

  const res = await pool.query(`SELECT * FROM events WHERE id=$1`, [id]);

  if (res.rowCount === 0) {
    const err = new Error("Event not found");
    err.statusCode = 404;
    throw err;
  }

  if (reqUserId !== res.rows[0].organizer_id) {
    const err = new Error("Not the Owner!");
    err.statusCode = 403;
    throw err;
  }

  const total_sold = res.rows[0].total_seats - res.rows[0].available_seats;

  if (total_seats < total_sold) {
    const err = new Error("Below tickets sold");
    err.statusCode = 400;
    throw err;
  }

  const total_available_seats =
    total_seats !== undefined ? total_seats - total_sold : null;

  const result = await pool.query(
    `
        UPDATE events 
        SET title = COALESCE($1,title),
            description = COALESCE($2,description),
            category = COALESCE($3,category),
            date = COALESCE($4,date),
            location = COALESCE($5,location),
            total_seats = COALESCE($6,total_seats),
            price  = COALESCE($7,price ),
            available_seats = COALESCE($8, available_seats) ,
            updated_at = NOW()
        
            WHERE id=$9 RETURNING *
        `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      total_available_seats,
      id,
    ],
  );

  return result.rows[0];
};

const deleteEventFromDB = async (id: string, reqUserId: string) => {
  // Check if id is not valid
  const checkID = Number(id);
  if (checkID <= 0 || Number.isNaN(checkID)) {
    const error = new Error("Invalid Id");
    error.statusCode = 400;
    throw error;
  }

  const res = await pool.query(`SELECT * FROM events WHERE id=$1`, [id]);

  // Check if event not found
  if (res.rowCount === 0) {
    const error = new Error("Event not found");
    error.statusCode = 404;
    throw error;
  }

  // Check if not the owner
  if (reqUserId !== res.rows[0].organizer_id) {
    const err = new Error("Not the Owner!");
    err.statusCode = 403;
    throw err;
  }

  const ifConfirmed = await pool.query(
    `SELECT * FROM bookings WHERE event_id=$1 AND status='confirmed'`,
    [id],
  );

  if (ifConfirmed.rows.length > 0) {
    const error = new Error("Event has confirmed bookings");
    error.statusCode = 400;
    throw error;
  }

  const result = await pool.query(`DELETE FROM events WHERE id=$1`, [id]);

  return null;
};

export const eventService = {
  createEventIntoDB,
  getAllEventFromDB,
  getSingleEventFromDB,
  updatedEventIntoDB,
  deleteEventFromDB,
};
