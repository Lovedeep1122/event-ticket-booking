import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import app from "../src/app";
import prisma from "../src/config/prisma";

describe("Auth API (/api/auth)", () => {
  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
  });

  describe("POST /api/auth/register", () => {
    it("registers a new user and returns a JWT without exposing the password", async () => {
      const res = await request(app).post("/api/auth/register").send({
        name: "Lovedeep Singh",
        email: "lovedeep@example.com",
        password: "password123",
      });

      expect(res.status).toBe(201);
      expect(res.body.token).toBeDefined();
      expect(res.body.user).toMatchObject({
        name: "Lovedeep Singh",
        email: "lovedeep@example.com",
        role: "USER",
      });
      expect(res.body.user.password).toBeUndefined();
    });

    it("rejects duplicate email registration with 409", async () => {
      await request(app).post("/api/auth/register").send({
        name: "User One",
        email: "dup@example.com",
        password: "password123",
      });

      const res = await request(app).post("/api/auth/register").send({
        name: "User Two",
        email: "dup@example.com",
        password: "password456",
      });

      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/already exists/i);
    });

    it("rejects missing or invalid input with 400", async () => {
      const res = await request(app).post("/api/auth/register").send({
        name: "",
        email: "not-an-email",
        password: "123",
      });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });
  });

  describe("POST /api/auth/login", () => {
    beforeEach(async () => {
      await request(app).post("/api/auth/register").send({
        name: "Lovedeep Singh",
        email: "login@example.com",
        password: "password123",
      });
    });

    it("logs in an existing user with valid credentials and returns a JWT", async () => {
      const res = await request(app).post("/api/auth/login").send({
        email: "login@example.com",
        password: "password123",
      });

      expect(res.status).toBe(200);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.email).toBe("login@example.com");
      expect(res.body.user.password).toBeUndefined();
    });

    it("rejects invalid password with 401", async () => {
      const res = await request(app).post("/api/auth/login").send({
        email: "login@example.com",
        password: "wrongpassword",
      });

      expect(res.status).toBe(401);
      expect(res.body.error).toMatch(/invalid/i);
    });
  });
});