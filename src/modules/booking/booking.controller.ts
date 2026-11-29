import type { NextFunction, Request, RequestHandler, Response } from "express";
import { bookingService } from "./booking.service";

const bookEventTickets: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const reqUserId = req.user!.id;
    const result = await bookingService.bookEventTicketsIntoDB(
      req.body,
      reqUserId,
    );

    res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getUserBookings = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const reqUserId = req.user!.id;
    const result = await bookingService.getUserBookingsFromDB(reqUserId);

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const cancelBooking: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const reqUserId = req.user!.id;
    const result = await bookingService.cancelBooking(id as string, reqUserId);

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const bookingController = {
  bookEventTickets,
  getUserBookings,
  cancelBooking,
};
