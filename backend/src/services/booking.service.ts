import prisma from "../config/prisma";
import { AppError } from "../utils/AppError";

const MAX_TICKETS_PER_BOOKING = 10;

export class BookingService {
  async bookTickets(userId: string, eventId: string, ticketsInput: unknown) {
    const tickets = Number(ticketsInput);
    if (
      !Number.isInteger(tickets) ||
      tickets < 1 ||
      tickets > MAX_TICKETS_PER_BOOKING
    ) {
      throw new AppError(
        `Tickets must be an integer between 1 and ${MAX_TICKETS_PER_BOOKING}`,
        400
      );
    }

    const event = await prisma.event.findUnique({ where: { id: eventId } });
    if (!event) {
      throw new AppError("Event not found", 404);
    }

    if (event.dateTime <= new Date()) {
      throw new AppError(
        "Cannot book tickets for an event that has already started",
        400
      );
    }

    if (event.seatsAvailable < tickets) {
      throw new AppError("Not enough seats available", 400);
    }

    const totalPrice = Number((event.ticketPrice * tickets).toFixed(2));

    const [updatedEvent, booking] = await prisma.$transaction([
      prisma.event.update({
        where: { id: eventId },
        data: { seatsAvailable: { decrement: tickets } },
      }),
      prisma.booking.create({
        data: {
          userId,
          eventId,
          tickets,
          totalPrice,
          status: "confirmed",
        },
        include: { event: true },
      }),
    ]);

    return {
      ...booking,
      event: updatedEvent,
    };
  }

  async addSeats(eventId: string, seatsInput: unknown) {
    const seats = Number(seatsInput);
    if (!Number.isInteger(seats) || seats < 1) {
      throw new AppError("seats must be a positive integer", 400);
    }

    const event = await prisma.event.findUnique({ where: { id: eventId } });
    if (!event) {
      throw new AppError("Event not found", 404);
    }

    return prisma.event.update({
      where: { id: eventId },
      data: { seatsAvailable: { increment: seats } },
    });
  }

  async getUserBookings(userId: string) {
    return prisma.booking.findMany({
      where: { userId },
      include: { event: true },
      orderBy: { bookedAt: "desc" },
    });
  }

  async cancelBooking(userId: string, bookingId: string) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { event: true },
    });

    if (!booking) {
      throw new AppError("Booking not found", 404);
    }

    if (booking.userId !== userId) {
      throw new AppError("You can only cancel your own bookings", 403);
    }

    if (booking.status === "cancelled") {
      throw new AppError("Booking is already cancelled", 400);
    }

    if (booking.event.dateTime <= new Date()) {
      throw new AppError(
        "Cannot cancel a booking after the event has started",
        400
      );
    }

    const [updatedBooking, updatedEvent] = await prisma.$transaction([
      prisma.booking.update({
        where: { id: bookingId },
        data: { status: "cancelled" },
      }),
      prisma.event.update({
        where: { id: booking.eventId },
        data: { seatsAvailable: { increment: booking.tickets } },
      }),
    ]);

    return {
      ...updatedBooking,
      event: updatedEvent,
    };
  }
}

export const bookingService = new BookingService();