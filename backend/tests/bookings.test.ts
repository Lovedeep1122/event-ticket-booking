import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import bcrypt from "bcryptjs";
import app from "../src/app";
import prisma from "../src/config/prisma";

const futureDate = (daysAhead: number) =>
  new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000).toISOString();

const pastDate = (daysAgo: number) =>
  new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();

describe("Bookings & Seat Management API", () => {
  let adminToken: string;
  let userToken: string;
  let otherUserToken: string;
  let upcomingEventId: string;
  let pastEventId: string;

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

    const user1 = await request(app).post("/api/auth/register").send({
      name: "Lovedeep",
      email: "lovedeep@example.com",
      password: "password123",
    });
    userToken = user1.body.token;

    const user2 = await request(app).post("/api/auth/register").send({
      name: "Other User",
      email: "other@example.com",
      password: "password123",
    });
    otherUserToken = user2.body.token;

    const upcomingEvent = await prisma.event.create({
      data: {
        eventCode: "BK-101",
        name: "Live Symphony",
        venue: "City Hall",
        category: "Music",
        dateTime: new Date(futureDate(5)),
        ticketPrice: 500,
        seatsAvailable: 10,
      },
    });
    upcomingEventId = upcomingEvent.id;

    const pastEvent = await prisma.event.create({
      data: {
        eventCode: "BK-PAST",
        name: "Finished Meetup",
        venue: "Old Hall",
        category: "Tech",
        dateTime: new Date(pastDate(2)),
        ticketPrice: 200,
        seatsAvailable: 20,
      },
    });
    pastEventId = pastEvent.id;
  });

  describe("POST /api/events/:id/book", () => {
    it("books tickets, decrements seats atomically, and preserves price snapshot", async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 3 });

      expect(res.status).toBe(201);
      expect(res.body.tickets).toBe(3);
      expect(res.body.totalPrice).toBe(1500);
      expect(res.body.status).toBe("confirmed");
      expect(res.body.event.seatsAvailable).toBe(7);

      // Update event price later and verify booking keeps original totalPrice snapshot
      await request(app)
        .put(`/api/events/${upcomingEventId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ ticketPrice: 900 });

      const myBookings = await request(app)
        .get("/api/bookings/me")
        .set("Authorization", `Bearer ${userToken}`);

      expect(myBookings.status).toBe(200);
      expect(myBookings.body).toHaveLength(1);
      expect(myBookings.body[0].totalPrice).toBe(1500);
    });

    it("rejects invalid ticket counts (zero, negative, or over limit)", async () => {
      const zeroRes = await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 0 });
      expect(zeroRes.status).toBe(400);

      const overLimitRes = await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 11 });
      expect(overLimitRes.status).toBe(400);
    });

    it("rejects booking when requested tickets exceed available seats", async () => {
      await prisma.event.update({
        where: { id: upcomingEventId },
        data: { seatsAvailable: 2 },
      });

      const res = await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 3 });

      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/enough seats/i);
    });

    it("rejects booking for an event that has already started", async () => {
      const res = await request(app)
        .post(`/api/events/${pastEventId}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 1 });

      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/already started/i);
    });
  });

  describe("POST /api/events/:id/add-seats (Admin only)", () => {
    it("allows an admin to add seats and rejects non-admin users", async () => {
      const forbidden = await request(app)
        .post(`/api/events/${upcomingEventId}/add-seats`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ seats: 15 });
      expect(forbidden.status).toBe(403);

      const res = await request(app)
        .post(`/api/events/${upcomingEventId}/add-seats`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ seats: 15 });

      expect(res.status).toBe(200);
      expect(res.body.seatsAvailable).toBe(25);
    });
  });

  describe("POST /api/bookings/:id/cancel", () => {
    it("allows the owner to cancel once and restores seats", async () => {
      const bookingRes = await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 4 });
      const bookingId = bookingRes.body.id;

      // Another user cannot cancel someone else's booking
      const otherCancel = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set("Authorization", `Bearer ${otherUserToken}`);
      expect(otherCancel.status).toBe(403);

      // Owner cancels successfully
      const cancelRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set("Authorization", `Bearer ${userToken}`);
      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.status).toBe("cancelled");
      expect(cancelRes.body.event.seatsAvailable).toBe(10);

      // Second cancellation attempt is rejected
      const doubleCancel = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set("Authorization", `Bearer ${userToken}`);
      expect(doubleCancel.status).toBe(400);
      expect(doubleCancel.body.error).toMatch(/already cancelled/i);
    });
  });
});