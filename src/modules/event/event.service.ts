import { pool } from "../../config/db";
import { AppError } from "../../middleware/error.middleware";
import type { EventBodyPayload } from "./event.interface";

const createEventIntoDB = async (id: string, payload: EventBodyPayload) => {
  const allowedKay = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price",
  ];

  if (!payload || typeof payload !== "object") {
    throw new AppError(400, "Validation failure", [
      {
        field: "Create event",
        message:
          "Missing or invalid required fields. Please check your input and try again",
      },
    ]);
  }

  const receivedKey = Object.keys(payload);

  const hasExtraKey = receivedKey.some((key) => !allowedKay.includes(key));
  if (hasExtraKey) {
    throw new AppError(400, "Validation failure", [
      {
        field: "Create event",
        message:
          "Only title, description, category, date, location, total_seats, price are accepted",
      },
    ]);
  }

  const { title, description, category, date, location, total_seats, price } =
    payload;

  const organizer_id = id;

  if (
    typeof title !== "string" ||
    !title.trim() ||
    typeof description !== "string" ||
    !description.trim() ||
    typeof category !== "string" ||
    !category.trim() ||
    typeof location !== "string" ||
    !location.trim() ||
    typeof date !== "string" ||
    !date.trim() ||
    !Number.isInteger(total_seats) ||
    total_seats <= 0 ||
    typeof price !== "number" ||
    Number.isNaN(price) ||
    price < 0 ||
    !organizer_id
  ) {
    throw new AppError(400, "Validation failure", [
      {
        field: "Create event",
        message:
          "Missing or invalid required fields. Please check your input and try again",
      },
    ]);
  }

  const parseDate = new Date(date);
  if (Number.isNaN(parseDate.getTime())) {
    throw new AppError(400, "Validation Failure", [
      {
        field: "Create event",
        message: "Invalid date format. Please provide a valid date.",
      },
    ]);
  }

  const available_seats = total_seats;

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
        
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *
    `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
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
    sql = `SELECT * FROM events WHERE title ILIKE $1 OR description ILIKE $1 ORDER BY created_at DESC`;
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
    throw new AppError(404, "Event not found!");
  }

  return result.rows[0];
};

const updatedEventIntoDB = async (
  id: string,
  payload: any,
  reqUserId: number,
) => {
  const allowedKay = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price",
  ];

  const receivedKey = Object.keys(payload);

  const hasExtraKey = receivedKey.some((key) => !allowedKay.includes(key));
  if (hasExtraKey) {
    throw new AppError(400, "Validation failure", [
      {
        field: "Update event",
        message:
          "Only title, description, category, date, location, total_seats, price are accepted",
      },
    ]);
  }

  const { title, description, category, date, location, total_seats, price } =
    payload;

  if (
    (title !== undefined && (typeof title !== "string" || !title.trim())) ||
    (description !== undefined &&
      (typeof description !== "string" || !description.trim())) ||
    (category !== undefined &&
      (typeof category !== "string" || !category.trim())) ||
    (location !== undefined &&
      (typeof location !== "string" || !location.trim())) ||
    (date !== undefined && (typeof date !== "string" || !date.trim())) ||
    (total_seats !== undefined &&
      (!Number.isInteger(total_seats) || total_seats <= 0)) ||
    (price !== undefined &&
      (typeof price !== "number" || Number.isNaN(price) || price < 0))
  ) {
    throw new AppError(400, "Validation failure", [
      {
        field: "Update event",
        message:
          "Missing or invalid required fields. Please check your input and try again",
      },
    ]);
  }

  if (date !== undefined) {
    let parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) {
      throw new AppError(400, "Validation failure", [
        {
          field: "Update event",
          message: "Invalid date format. Please provide a valid date.",
        },
      ]);
    }
  }

  const res = await pool.query(`SELECT * FROM events WHERE id=$1`, [id]);

  if (res.rowCount === 0) {
    throw new AppError(404, "Event not found!");
  }

  if (Number(reqUserId) !== Number(res.rows[0].organizer_id)) {
    throw new AppError(403, "Not the Owner!");
  }

  const bookingData = await pool.query(
    `
    SELECT * FROM bookings WHERE event_id=$1 AND status='confirmed'
    `,
    [id],
  );
  // console.log(bookingData.rows);
  let sold = 0;
  const sum_available_seats = bookingData.rows.map(
    (booking) => (sold += booking.tickets_booked),
  );

  if (total_seats !== undefined && total_seats < sold) {
    throw new AppError(400, "Below tickets sold", [
      {
        field: "Update event",
        message: "Below tickets sold, all tickets",
      },
    ]);
  }

  const total_available_seats =
    total_seats !== undefined ? total_seats - sold : null;
  // console.log(reqUserId);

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
  if (!Number.isInteger(checkID) || checkID <= 0) {
    throw new AppError(400, "Invalid Id", [
      {
        field: "Delete event",
        message: "Invalid Id, is not valid",
      },
    ]);
  }

  const res = await pool.query(`SELECT * FROM events WHERE id=$1`, [id]);

  // Check if event not found
  if (res.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }

  // Check if not the owner
  if (Number(reqUserId) !== Number(res.rows[0].organizer_id)) {
    throw new AppError(403, "Not the Owner!");
  }

  const ifConfirmed = await pool.query(
    `SELECT * FROM bookings WHERE event_id=$1 AND status='confirmed'`,
    [id],
  );

  if (ifConfirmed.rows.length > 0) {
    throw new AppError(400, "Event has confirmed bookings", [
      {
        field: "Delete event",
        message: "Cannot delete an event that already has confirmed bookings.",
      },
    ]);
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
