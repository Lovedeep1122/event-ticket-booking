
import prisma from "../config/prisma";
import { AppError } from "../utils/AppError";

interface EventRecord {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: Date;
  ticketPrice: number;
  seatsAvailable: number;
}

export interface CreateEventInput {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  seatsAvailable: number;
}

export interface UpdateEventInput {
  eventCode?: string;
  name?: string;
  venue?: string;
  category?: string;
  dateTime?: string;
  ticketPrice?: number;
  seatsAvailable?: number;
}

export interface SearchEventFilters {
  name?: string;
  category?: string;
  venue?: string;
  minPrice?: number;
  maxPrice?: number;
  date?: string;
  includePast?: boolean;
}

export class EventService {
  async createEvent(input: CreateEventInput) {
    const eventCode = input.eventCode?.trim();
    const name = input.name?.trim();
    const venue = input.venue?.trim();
    const category = input.category?.trim();
    const parsedDate = new Date(input.dateTime);
    const ticketPrice = Number(input.ticketPrice);
    const seatsAvailable = Number(input.seatsAvailable);

    if (!eventCode || !name || !venue || !category) {
      throw new AppError(
        "eventCode, name, venue, and category are required",
        400
      );
    }

    if (Number.isNaN(parsedDate.getTime())) {
      throw new AppError("Valid dateTime is required", 400);
    }

    if (Number.isNaN(ticketPrice) || ticketPrice < 0) {
      throw new AppError("ticketPrice must be a non-negative number", 400);
    }

    if (
      !Number.isInteger(seatsAvailable) ||
      seatsAvailable < 0
    ) {
      throw new AppError("seatsAvailable must be a non-negative integer", 400);
    }

    const existing = await prisma.event.findUnique({ where: { eventCode } });
    if (existing) {
      throw new AppError("An event with this event code already exists", 409);
    }

    return prisma.event.create({
      data: {
        eventCode,
        name,
        venue,
        category,
        dateTime: parsedDate,
        ticketPrice,
        seatsAvailable,
      },
    });
  }

  async listEvents(includePast = false) {
    const where = includePast ? {} : { dateTime: { gt: new Date() } };
    return prisma.event.findMany({
      where,
      orderBy: { dateTime: "asc" },
    });
  }

  async getEventById(id: string) {
    const event = await prisma.event.findUnique({ where: { id } });
    if (!event) {
      throw new AppError("Event not found", 404);
    }
    return event;
  }

  async searchEvents(filters: SearchEventFilters) {
    const events = await this.listEvents(filters.includePast ?? false);

   return events.filter((event: EventRecord) => {
      if (
        filters.name &&
        !event.name.toLowerCase().includes(filters.name.toLowerCase())
      ) {
        return false;
      }

      if (
        filters.category &&
        event.category.toLowerCase() !== filters.category.toLowerCase()
      ) {
        return false;
      }

      if (
        filters.venue &&
        !event.venue.toLowerCase().includes(filters.venue.toLowerCase())
      ) {
        return false;
      }

      if (
        filters.minPrice !== undefined &&
        event.ticketPrice < filters.minPrice
      ) {
        return false;
      }

      if (
        filters.maxPrice !== undefined &&
        event.ticketPrice > filters.maxPrice
      ) {
        return false;
      }

      if (filters.date) {
        const eventDateStr = event.dateTime.toISOString().slice(0, 10);
        if (eventDateStr !== filters.date) {
          return false;
        }
      }

      return true;
    });
  }

  async updateEvent(id: string, input: UpdateEventInput) {
    const existing = await prisma.event.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError("Event not found", 404);
    }

    const data: Record<string, unknown> = {};

    if (input.eventCode !== undefined) {
      const code = input.eventCode.trim();
      if (!code) throw new AppError("eventCode cannot be empty", 400);
      if (code !== existing.eventCode) {
        const duplicate = await prisma.event.findUnique({
          where: { eventCode: code },
        });
        if (duplicate) {
          throw new AppError(
            "An event with this event code already exists",
            409
          );
        }
      }
      data.eventCode = code;
    }

    if (input.name !== undefined) {
      const name = input.name.trim();
      if (!name) throw new AppError("name cannot be empty", 400);
      data.name = name;
    }

    if (input.venue !== undefined) {
      const venue = input.venue.trim();
      if (!venue) throw new AppError("venue cannot be empty", 400);
      data.venue = venue;
    }

    if (input.category !== undefined) {
      const category = input.category.trim();
      if (!category) throw new AppError("category cannot be empty", 400);
      data.category = category;
    }

    if (input.dateTime !== undefined) {
      const parsedDate = new Date(input.dateTime);
      if (Number.isNaN(parsedDate.getTime())) {
        throw new AppError("Valid dateTime is required", 400);
      }
      data.dateTime = parsedDate;
    }

    if (input.ticketPrice !== undefined) {
      const price = Number(input.ticketPrice);
      if (Number.isNaN(price) || price < 0) {
        throw new AppError("ticketPrice must be a non-negative number", 400);
      }
      data.ticketPrice = price;
    }

    if (input.seatsAvailable !== undefined) {
      const seats = Number(input.seatsAvailable);
      if (!Number.isInteger(seats) || seats < 0) {
        throw new AppError("seatsAvailable must be a non-negative integer", 400);
      }
      data.seatsAvailable = seats;
    }

    return prisma.event.update({ where: { id }, data });
  }

  async deleteEvent(id: string) {
    const existing = await prisma.event.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError("Event not found", 404);
    }

    await prisma.event.delete({ where: { id } });
    return { message: "Event deleted successfully" };
  }
}

export const eventService = new EventService();