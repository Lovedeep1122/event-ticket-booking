import { Router } from "express";
import {
  createEvent,
  listEvents,
  searchEvents,
  getEventById,
  updateEvent,
  deleteEvent,
} from "../controllers/event.controller";
import { bookTickets, addSeats } from "../controllers/booking.controller";
import { requireAuth, requireAdmin } from "../middleware/auth.middleware";

const router = Router();

router.get("/search", searchEvents);
router.get("/", listEvents);
router.get("/:id", getEventById);

router.post("/", requireAuth, requireAdmin, createEvent);
router.put("/:id", requireAuth, requireAdmin, updateEvent);
router.delete("/:id", requireAuth, requireAdmin, deleteEvent);

router.post("/:id/book", requireAuth, bookTickets);
router.post("/:id/add-seats", requireAuth, requireAdmin, addSeats);

export default router;