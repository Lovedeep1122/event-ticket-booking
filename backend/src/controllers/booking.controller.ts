import { Response, NextFunction } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import { bookingService } from "../services/booking.service";

export async function bookTickets(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const booking = await bookingService.bookTickets(
      req.user!.userId,
      String(req.params.id),
      req.body.tickets
    );
    res.status(201).json(booking);
  } catch (err) {
    next(err);
  }
}

export async function addSeats(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const event = await bookingService.addSeats(
      String(req.params.id),
      req.body.seats
    );
    res.status(200).json(event);
  } catch (err) {
    next(err);
  }
}

export async function getMyBookings(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const bookings = await bookingService.getUserBookings(req.user!.userId);
    res.status(200).json(bookings);
  } catch (err) {
    next(err);
  }
}

export async function cancelBooking(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const booking = await bookingService.cancelBooking(
      req.user!.userId,
      String(req.params.id)
    );
    res.status(200).json(booking);
  } catch (err) {
    next(err);
  }
}