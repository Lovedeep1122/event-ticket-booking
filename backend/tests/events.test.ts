import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import bcrypt from "bcryptjs";
import app from "../src/app";
import prisma from "../src/config/prisma";

const futureDate = (daysAhead: number) =>
  new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000).toISOString();

const pastDate = (daysAgo: number) =>
  new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();

describe("Events API (/api/events)", () => {
  let adminToken: string;
  let userToken: string;

  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    const hashedPassword = await bcrypt.hash("password123", 10);

    await prisma.user.create({
      data: {
        name: "Admin User",
        email: "admin@example.com",
        password: hashedPassword,
        role: "ADMIN",
      },
    });

    const adminLogin = await request(app).post("/api/auth/login").send({
      email: "admin@example.com",
      password: "password123",
    });
    adminToken = adminLogin.body.token;

    const userReg = await request(app).post("/api/auth/register").send({
      name: "Regular User",
      email: "user@example.com",
      password: "password123",
    });
    userToken = userReg.body.token;
  });

  describe("POST /api/events (Admin only)", () => {
    it("allows an admin to create a new event", async () => {
      const res = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          eventCode: "EVT-101",
          name: "Rock Night Live",
          venue: "Salt Lake Stadium",
          category: "Music",
          dateTime: futureDate(5),
          ticketPrice: 999,
          seatsAvailable: 100,
        });

      expect(res.status).toBe(201);
      expect(res.body.eventCode).toBe("EVT-101");
      expect(res.body.seatsAvailable).toBe(100);
    });

    it("rejects unauthenticated requests with 401", async () => {
      const res = await request(app).post("/api/events").send({
        eventCode: "EVT-102",
        name: "Unauthorized Event",
        venue: "Hall A",
        category: "Tech",
        dateTime: futureDate(3),
        ticketPrice: 500,
        seatsAvailable: 50,
      });

      expect(res.status).toBe(401);
    });

    it("rejects non-admin users with 403", async () => {
      const res = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          eventCode: "EVT-103",
          name: "Forbidden Event",
          venue: "Hall B",
          category: "Tech",
          dateTime: futureDate(3),
          ticketPrice: 500,
          seatsAvailable: 50,
        });

      expect(res.status).toBe(403);
    });

    it("enforces unique eventCode with 409", async () => {
      const payload = {
        eventCode: "EVT-DUP",
        name: "First Event",
        venue: "Arena 1",
        category: "Comedy",
        dateTime: futureDate(4),
        ticketPrice: 400,
        seatsAvailable: 80,
      };

      await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(payload);

      const res = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ ...payload, name: "Duplicate Code Event" });

      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/event code/i);
    });
  });

  describe("GET /api/events", () => {
    it("returns only upcoming events sorted by date ascending", async () => {
      await prisma.event.createMany({
        data: [
          {
            eventCode: "PAST-1",
            name: "Past Concert",
            venue: "Old Hall",
            category: "Music",
            dateTime: new Date(pastDate(2)),
            ticketPrice: 300,
            seatsAvailable: 20,
          },
          {
            eventCode: "UP-2",
            name: "Later Conference",
            venue: "Tech Park",
            category: "Tech",
            dateTime: new Date(futureDate(10)),
            ticketPrice: 1500,
            seatsAvailable: 200,
          },
          {
            eventCode: "UP-1",
            name: "Sooner Workshop",
            venue: "Hub A",
            category: "Tech",
            dateTime: new Date(futureDate(2)),
            ticketPrice: 500,
            seatsAvailable: 40,
          },
        ],
      });

      const res = await request(app).get("/api/events");

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2);
      expect(res.body[0].eventCode).toBe("UP-1");
      expect(res.body[1].eventCode).toBe("UP-2");
    });
  });

  describe("GET /api/events/search", () => {
    beforeEach(async () => {
      await prisma.event.createMany({
        data: [
          {
            eventCode: "S-1",
            name: "Indie Music Fest",
            venue: "Kolkata Arena",
            category: "Music",
            dateTime: new Date("2027-03-15T18:00:00.000Z"),
            ticketPrice: 800,
            seatsAvailable: 120,
          },
          {
            eventCode: "S-2",
            name: "Java Backend Summit",
            venue: "Bengaluru Tech Center",
            category: "Tech",
            dateTime: new Date("2027-04-20T10:00:00.000Z"),
            ticketPrice: 2000,
            seatsAvailable: 300,
          },
          {
            eventCode: "S-3",
            name: "Standup Comedy Night",
            venue: "Kolkata Club",
            category: "Comedy",
            dateTime: new Date("2027-03-15T20:00:00.000Z"),
            ticketPrice: 450,
            seatsAvailable: 60,
          },
        ],
      });
    });

    it("filters by name, category, venue, price range, and date", async () => {
      const byCategoryAndVenue = await request(app)
        .get("/api/events/search")
        .query({ category: "music", venue: "kolkata" });

      expect(byCategoryAndVenue.status).toBe(200);
      expect(byCategoryAndVenue.body).toHaveLength(1);
      expect(byCategoryAndVenue.body[0].eventCode).toBe("S-1");

      const byPriceAndDate = await request(app)
        .get("/api/events/search")
        .query({ minPrice: "400", maxPrice: "900", date: "2027-03-15" });

      expect(byPriceAndDate.status).toBe(200);
      expect(byPriceAndDate.body).toHaveLength(2);

      const byName = await request(app)
        .get("/api/events/search")
        .query({ name: "backend" });

      expect(byName.status).toBe(200);
      expect(byName.body).toHaveLength(1);
      expect(byName.body[0].eventCode).toBe("S-2");
    });
  });

  describe("PUT & DELETE /api/events/:id (Admin only)", () => {
    it("updates an event and deletes it as admin", async () => {
      const created = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          eventCode: "EVT-EDIT",
          name: "Old Name",
          venue: "Old Venue",
          category: "Art",
          dateTime: futureDate(6),
          ticketPrice: 600,
          seatsAvailable: 50,
        });

      const eventId = created.body.id;

      const updated = await request(app)
        .put(`/api/events/${eventId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ name: "Updated Art Expo", ticketPrice: 750 });

      expect(updated.status).toBe(200);
      expect(updated.body.name).toBe("Updated Art Expo");
      expect(updated.body.ticketPrice).toBe(750);

      const deleted = await request(app)
        .delete(`/api/events/${eventId}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(deleted.status).toBe(200);

      const fetchDeleted = await request(app).get(`/api/events/${eventId}`);
      expect(fetchDeleted.status).toBe(404);
    });
  });
});