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

export const bookingController = {
  bookEventTickets,
};
