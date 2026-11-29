import express from "express";
import cors from "cors";
import type { Request, Response } from "express";
import { authRouter } from "./modules/auth/auth.route";
import { eventRouter } from "./modules/event/event.route";
import { bookingRouter } from "./modules/booking/booking.router";
import { globalErrorHandler } from "./middleware/error.middleware";

const app = express();

//* Middlewares
app.use(express.json());
app.use(cors({ origin: "http://localhost:5000" }));

// Routes
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRouter);

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Server is Running!!!",
  });
});

app.use(globalErrorHandler);

export default app;
