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

const getAllEvent: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await eventService.getAllEventFromDB(req.query);
    res.status(200).json({
      success: true,
      message: "Events retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getSingleEvent: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const checkID = Number(id);
    if (checkID <= 0 || Number.isNaN(checkID)) {
      const error = new Error("Invalid Id");
      error.statusCode = 400;
      throw error;
    }
    console.log(checkID);
    const result = await eventService.getSingleEventFromDB(id as string);

    res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const updateEvent: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const { id: reqUserId } = req.user!;
    const checkID = Number(id);
    if (checkID <= 0 || Number.isNaN(checkID)) {
      const error = new Error("Invalid Id");
      error.statusCode = 400;
      throw error;
    }

    if (!req.body || Object.keys(req.body).length === 0) {
      const err = new Error("Empty Body");
      err.statusCode = 400;
      throw err;
    }

    const result = await eventService.updatedEventIntoDB(
      id as string,
      req.body,
      reqUserId,
    );

    res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const deleteEvent: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const { id: reqUserId } = req.user!;

    const result = await eventService.deleteEventFromDB(
      id as string,
      reqUserId,
    );

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const eventController = {
  createEvent,
  getAllEvent,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
