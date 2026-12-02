import type { NextFunction, Request, RequestHandler, Response } from "express";
import { eventService } from "./event.service";
import { AppError } from "../../middleware/error.middleware";
import sendResponse from "../../utils/sendResponse";

const createEvent: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.user!;
    const result = await eventService.createEventIntoDB(id, req.body);
    sendResponse(res, {
      statusCode: 201,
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
    sendResponse(res, {
      statusCode: 200,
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
    if (!Number.isInteger(checkID) || checkID <= 0) {
      throw new AppError(400, "Invalid Id", [
        {
          field: "Get single event",
          message: "Invalid Id, id is not valid",
        },
      ]);
    }
    // console.log(checkID);
    const result = await eventService.getSingleEventFromDB(id as string);

    sendResponse(res, {
      statusCode: 200,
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
    if (checkID <= 0 || !Number.isInteger(checkID)) {
      throw new AppError(400, "Invalid Id", [
        {
          field: "Update event",
          message: "Invalid Id, id is not valid",
        },
      ]);
    }

    const allowedFields = [
      "title",
      "description",
      "category",
      "date",
      "location",
      "total_seats",
      "price",
    ];
    const hasValidField = allowedFields.some(
      (field) => req.body && req.body[field] !== undefined,
    );

    if (!hasValidField) {
      throw new AppError(
        400,
        "Validation failure, at least one updatable field is required",
        [
          {
            field: "Update event",
            message: "Empty Body, body was empty",
          },
        ],
      );
    }

    const result = await eventService.updatedEventIntoDB(
      id as string,
      req.body,
      reqUserId,
    );

    sendResponse(res, {
      statusCode: 200,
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

    sendResponse(res, {
      statusCode: 200,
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
