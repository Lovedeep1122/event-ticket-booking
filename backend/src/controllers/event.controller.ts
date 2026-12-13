import { Request, Response, NextFunction } from "express";
import { eventService } from "../services/event.service";

function parseQueryString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0
    ? value.trim()
    : undefined;
}

function parseQueryNumber(value: unknown): number | undefined {
  if (typeof value !== "string" || value.trim() === "") return undefined;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? undefined : parsed;
}

export async function createEvent(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const event = await eventService.createEvent(req.body);
    res.status(201).json(event);
  } catch (err) {
    next(err);
  }
}

export async function listEvents(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const includePast = req.query.includePast === "true";
    const events = await eventService.listEvents(includePast);
    res.status(200).json(events);
  } catch (err) {
    next(err);
  }
}

export async function searchEvents(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const events = await eventService.searchEvents({
      name: parseQueryString(req.query.name),
      category: parseQueryString(req.query.category),
      venue: parseQueryString(req.query.venue),
      minPrice: parseQueryNumber(req.query.minPrice),
      maxPrice: parseQueryNumber(req.query.maxPrice),
      date: parseQueryString(req.query.date),
      includePast: req.query.includePast === "true",
    });
    res.status(200).json(events);
  } catch (err) {
    next(err);
  }
}

export async function getEventById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const event = await eventService.getEventById(String(req.params.id));
    res.status(200).json(event);
  } catch (err) {
    next(err);
  }
}

export async function updateEvent(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const event = await eventService.updateEvent(
      String(req.params.id),
      req.body
    );
    res.status(200).json(event);
  } catch (err) {
    next(err);
  }
}

export async function deleteEvent(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await eventService.deleteEvent(String(req.params.id));
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}