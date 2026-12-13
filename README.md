# Event Ticket Booking System

A full-stack Event Ticket Booking System built using Test-Driven Development (TDD), clean layered architecture, and role-based access control.

## Features

- **Authentication & Authorization:** User registration and login with bcrypt password hashing, JWT authentication, and `USER` / `ADMIN` role enforcement.
- **Event Management (Admin):** Create, edit, and delete events with unique `eventCode` enforcement, plus top up seat inventory via `add-seats`.
- **Event Discovery & Filtering:** Browse upcoming events and filter by name, venue, category, date range, and ticket price range.
- **Ticket Booking & Cancellation:** Atomic seat reservation and restoration using database transactions, ticket quantity validation, past-event protection, price snapshotting, and owner-only single cancellation.
- **Responsive Frontend:** React + Tailwind CSS SPA supporting both attendee booking workflows and an admin dashboard.

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | Node.js, Express, TypeScript, Prisma ORM, SQLite, bcryptjs, jsonwebtoken |
| **Testing** | Vitest, Supertest |
| **Frontend** | React, TypeScript, Vite, Tailwind CSS |
| **CI/CD** | GitHub Actions |

## Project Structure

```text
event-ticket-booking/
├── .github/workflows/ci.yml   # Automated backend tests & frontend build
├── backend/                   # Express + TypeScript + Prisma API & Vitest suite
├── frontend/                  # React + Tailwind CSS SPA
├── docs/
│   ├── test-report.txt        # Verbose Vitest test run output
│   └── screenshots/           # Application UI screenshots
├── prompts/                   # Complete, unedited AI interaction logs
└── README.md