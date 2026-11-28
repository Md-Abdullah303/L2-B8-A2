import type { NextFunction, Request, RequestHandler, Response } from "express";
import { eventService } from "./event.service";

const createEvent: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.user!;
    const result = await eventService.createEventIntoDB(id, req.body);
    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const eventController = {
  createEvent,
};
