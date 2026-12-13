import { Router } from "express";
import {
  getMyBookings,
  cancelBooking,
} from "../controllers/booking.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = Router();

router.get("/me", requireAuth, getMyBookings);
router.post("/:id/cancel", requireAuth, cancelBooking);

export default router;