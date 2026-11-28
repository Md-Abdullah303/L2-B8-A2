import { pool } from "../../config/db";
import type { createEventTicketPayload } from "./booking.interface";

const bookEventTicketsIntoDB = async (
  payload: createEventTicketPayload,
  reqUserId: string,
) => {
  const { event_id, tickets_booked } = payload;

  if (!event_id || !tickets_booked || tickets_booked <= 0) {
    const err = new Error("Validation failure");
    err.statusCode = 400;
    throw err;
  }

  const event = await pool.query(`SELECT * FROM events WHERE id=$1`, [
    event_id,
  ]);

  // Check if event not found
  if (event.rowCount === 0) {
    const err = new Error("Not Found");
    err.statusCode = 404;
    throw err;
  }

  // Check if event's organizer id and user id are same
  if (event.rows[0].organizer_id === reqUserId) {
    const err = new Error("Forbidden");
    err.statusCode = 403;
    throw err;
  }

  // Check if date valid?
  const parseDate = new Date(event.rows[0].date);
  const nowDate = new Date();
  if (Number.isNaN(parseDate.getTime())) {
    const err = new Error("Validation Failure");
    err.statusCode = 400;
    throw err;
  }
  if (parseDate.getTime() <= nowDate.getTime()) {
    const err = new Error("Event already passed");
    err.statusCode = 400;
    throw err;
  }

  // Check are all seats are sold out
  if (event.rows[0].available_seats < tickets_booked) {
    const err = new Error("Sold out");
    err.statusCode = 400;
    throw err;
  }

  const uAvailable_seats = event.rows[0].available_seats - tickets_booked;

  const update_available_seats = await pool.query(
    `
    UPDATE events
    SET available_seats = COALESCE($1,available_seats)
    WHERE id=$2
    `,
    [uAvailable_seats, event_id],
  );

  // Check if update_available_seats not found
  if (update_available_seats.rowCount === 0) {
    const err = new Error("Not Found");
    err.statusCode = 404;
    throw err;
  }

  const total_price: number = event.rows[0].price * tickets_booked;
  const status: string = "confirmed";

  const result = await pool.query(
    `
        INSERT INTO bookings 
        (event_id,attendee_id,tickets_booked,total_price,status) 
        VALUES ($1,$2,$3,$4,$5) RETURNING *
    `,
    [event_id, reqUserId, tickets_booked, total_price, status],
  );

  return result.rows[0];
};

const getUserBookingsFromDB = async (reqUserId: string) => {
  //1-> returns only the bookings of req.user.id, newest first
  //2-> Join diya kaj ta korte hobe

  const result = await pool.query(
    `
        SELECT 
        b.id,
        json_build_object(
            'id', e.id,
            'title', e.title,
            'date', e.date,
            'location', e.location
        ) AS event,
        b.tickets_booked,
        b.total_price,
        b.status,
        b.created_at

        FROM bookings b
        INNER JOIN events e ON b.event_id = e.id
        WHERE b.attendee_id = $1  
        ORDER BY b.created_at DESC
        
        `,
    [reqUserId],
  );

  return result.rows;
};

export const bookingService = {
  bookEventTicketsIntoDB,
  getUserBookingsFromDB,
};
