import { Router } from "express";
import { eventController } from "./event.controller";
import { authMiddleware } from "../../middleware/auth.middleware";

const router = Router();

// Public Route
router.get("/", eventController.getAllEvent);
router.get("/:id", eventController.getSingleEvent);

// Protected Route
router.post(
  "/",
  authMiddleware.verifyToken,
  authMiddleware.verifyRoles("organizer"),
  eventController.createEvent,
);
router.patch(
  "/:id",
  authMiddleware.verifyToken,
  authMiddleware.verifyRoles("organizer "),
  eventController.updateEvent,
);

export const eventRouter = router;
