import { Router } from "express";
import {
  createEvent,
  listEvents,
  searchEvents,
  getEventById,
  updateEvent,
  deleteEvent,
} from "../controllers/event.controller";
import { requireAuth, requireAdmin } from "../middleware/auth.middleware";

const router = Router();

// Keep /search before /:id so Express doesn't match "search" as an id
router.get("/search", searchEvents);
router.get("/", listEvents);
router.get("/:id", getEventById);

router.post("/", requireAuth, requireAdmin, createEvent);
router.put("/:id", requireAuth, requireAdmin, updateEvent);
router.delete("/:id", requireAuth, requireAdmin, deleteEvent);

export default router;