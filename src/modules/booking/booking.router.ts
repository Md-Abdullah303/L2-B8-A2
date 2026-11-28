import { Router } from "express";
import { authMiddleware } from "../../middleware/auth.middleware";
import { bookingController } from "./booking.controller";

const router = Router();

router.post(
  "/",
  authMiddleware.verifyToken,
  authMiddleware.verifyRoles("attendee", "organizer"),
  bookingController.bookEventTickets,
);

export const bookingRouter = router;
