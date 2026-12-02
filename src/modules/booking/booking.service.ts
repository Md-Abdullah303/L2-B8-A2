import { pool } from "../../config/db";
import { AppError } from "../../middleware/error.middleware";
import type { createEventTicketPayload } from "./booking.interface";

const bookEventTicketsIntoDB = async (
  payload: createEventTicketPayload,
  reqUserId: string,
) => {
  const allowedKay = ["event_id", "tickets_booked"];

  if (!payload || typeof payload !== "object") {
    throw new AppError(400, "Validation failure", [
      { field: "Create Bookings", message: "Request body is required" },
    ]);
  }

  const receivedKey = Object.keys(payload);

  const hasExtraKey = receivedKey.some((key) => !allowedKay.includes(key));
  if (hasExtraKey) {
    throw new AppError(400, "Validation failure", [
      {
        field: "Create Bookings",
        message: "Only event_id, tickets_booked are accepted",
      },
    ]);
  }
  const { event_id, tickets_booked } = payload;

  if (
    !Number.isInteger(event_id) ||
    event_id <= 0 ||
    !Number.isInteger(tickets_booked) ||
    tickets_booked <= 0
  ) {
    throw new AppError(400, "Validation failure", [
      {
        field: "Book event Tickets",
        message: "Validation failure, event_id or tickets_booked",
      },
    ]);
  }

  const event = await pool.query(`SELECT * FROM events WHERE id=$1`, [
    event_id,
  ]);

  // Check if event not found
  if (event.rowCount === 0) {
    throw new AppError(404, "Not Found");
  }

  // Check if event's organizer id and user id are same
  if (Number(event.rows[0].organizer_id) === Number(reqUserId)) {
    throw new AppError(403, "Forbidden");
  }

  // Check if date valid?
  const parseDate = new Date(event.rows[0].date);
  const nowDate = new Date();
  if (Number.isNaN(parseDate.getTime())) {
    throw new AppError(400, "Validation Failure", [
      {
        field: "Book event Tickets",
        message: "Invalid date format. Please provide a valid date.",
      },
    ]);
  }
  if (parseDate.getTime() <= nowDate.getTime()) {
    throw new AppError(400, "Validation Failure", [
      {
        field: "Book event Tickets",
        message: "Event already passed",
      },
    ]);
  }

  // Check are all seats are sold out
  if (event.rows[0].available_seats < tickets_booked) {
    throw new AppError(400, "Sold out", [
      {
        field: "Book event Tickets",
        message: "All tickets are sold!",
      },
    ]);
  }

  const uAvailable_seats = event.rows[0].available_seats - tickets_booked;

  const update_available_seats = await pool.query(
    `
    UPDATE events
    SET available_seats = COALESCE($1,available_seats),
        updated_at = NOW()
    WHERE id=$2
    `,
    [uAvailable_seats, event_id],
  );

  // Check if update_available_seats not found
  if (update_available_seats.rowCount === 0) {
    throw new AppError(404, "Not Found");
  }

  const total_price = Number(
    (Number(event.rows[0].price) * tickets_booked).toFixed(2),
  );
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

const cancelBooking = async (id: string, reqUserId: string) => {
  // Check if id invalid
  const checkId = Number(id);
  if (!Number.isInteger(checkId) || checkId <= 0) {
    throw new AppError(400, "Invalid ID", [
      {
        field: "Cancel Booking",
        message: "Validation Failure, invalid id",
      },
    ]);
  }

  // Check if user do not exist
  const bookingData = await pool.query(`SELECT * FROM bookings WHERE id=$1`, [
    id,
  ]);

  if (bookingData.rowCount === 0) {
    throw new AppError(404, "Booking Not Found");
  }

  // Check if attendee_id is not req.user.id
  if (Number(bookingData.rows[0].attendee_id) !== Number(reqUserId)) {
    throw new AppError(403, "Forbidden");
  }

  // Check if the booking status is already cancelled
  if (bookingData.rows[0].status === "cancelled") {
    throw new AppError(409, "Already cancelled");
  }

  // Check if event do not exist
  const eventsData = await pool.query(`SELECT * FROM events WHERE id=$1`, [
    bookingData.rows[0].event_id,
  ]);

  if (eventsData.rowCount === 0) {
    throw new AppError(404, "Booking event is not found");
  }

  // Check If the event date has already passed, return 400 Bad Request
  const parseDate = new Date(eventsData.rows[0].date);
  const now = new Date();

  if (parseDate.getTime() <= now.getTime()) {
    throw new AppError(400, "Bad Request", [
      {
        field: "Cancel Booking",
        message: "Bad Request, event is already passed",
      },
    ]);
  }

  // Now Update the booking status to cancelled and add tickets_booked back to the event's available_seats.

  const status = "cancelled";
  let updated_available_seats =
    eventsData.rows[0].available_seats + bookingData.rows[0].tickets_booked;

  const update_seats = await pool.query(
    `
        UPDATE events
        SET available_seats = COALESCE($1, available_seats),
            updated_at = NOW()
        WHERE id=$2
      `,
    [updated_available_seats, bookingData.rows[0].event_id],
  );

  const result = await pool.query(
    `
        UPDATE bookings
        SET status = COALESCE($1,'cancelled'),
            updated_at = NOW()
        WHERE id=$2 RETURNING *
        `,
    [status, id],
  );

  return result.rows[0];
};

export const bookingService = {
  bookEventTicketsIntoDB,
  getUserBookingsFromDB,
  cancelBooking,
};
