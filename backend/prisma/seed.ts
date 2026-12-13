import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash("admin123", 10);
  const userPassword = await bcrypt.hash("user123", 10);

  await prisma.user.upsert({
    where: { email: "admin@eventbook.com" },
    update: {},
    create: {
      name: "Platform Admin",
      email: "admin@eventbook.com",
      password: adminPassword,
      role: "ADMIN",
    },
  });

  await prisma.user.upsert({
    where: { email: "user@eventbook.com" },
    update: {},
    create: {
      name: "Demo Attendee",
      email: "user@eventbook.com",
      password: userPassword,
      role: "USER",
    },
  });

  const sampleEvents = [
    {
      eventCode: "MUS-2027-01",
      name: "Kolkata Indie Music Festival",
      venue: "Nicco Park Grounds, Kolkata",
      category: "Music",
      dateTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      ticketPrice: 799,
      seatsAvailable: 120,
    },
    {
      eventCode: "TECH-2027-02",
      name: "Full-Stack Craftsmanship Summit",
      venue: "Bengaluru International Exhibition Centre",
      category: "Tech",
      dateTime: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      ticketPrice: 1499,
      seatsAvailable: 85,
    },
    {
      eventCode: "COM-2027-03",
      name: "Weekend Standup Showcase",
      venue: "Habitat Comedy Club, Mumbai",
      category: "Comedy",
      dateTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      ticketPrice: 499,
      seatsAvailable: 40,
    },
    {
      eventCode: "ART-2027-04",
      name: "Modern Digital Art Expo",
      venue: "India Habitat Centre, New Delhi",
      category: "Art",
      dateTime: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
      ticketPrice: 350,
      seatsAvailable: 60,
    },
    {
      eventCode: "SPT-2027-05",
      name: "Night Marathon & Fitness Carnival",
      venue: "Salt Lake Stadium, Kolkata",
      category: "Sports",
      dateTime: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      ticketPrice: 600,
      seatsAvailable: 3,
    },
  ];

  for (const event of sampleEvents) {
    await prisma.event.upsert({
      where: { eventCode: event.eventCode },
      update: {},
      create: event,
    });
  }

  console.log("Seed complete:");
  console.log("  Admin: admin@eventbook.com / admin123");
  console.log("  User:  user@eventbook.com  / user123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });