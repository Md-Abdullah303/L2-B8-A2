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
router.get(
  "/",
  authMiddleware.verifyToken,
  authMiddleware.verifyRoles("attendee", "organizer"),
  bookingController.getUserBookings,
);
router.patch(
  "/:id/cancel",
  authMiddleware.verifyToken,
  authMiddleware.verifyRoles("attendee", "organizer"),
  bookingController.cancelBooking,
);

export const bookingRouter = router;
