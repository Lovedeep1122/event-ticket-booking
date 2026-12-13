tart assignment

You have about 27 hours before Sunday's 10:00 PM IST deadline, which is plenty of time if we work in tight, disciplined TDD blocks.   
Incubyte pre-placement talk FAQ.pdf

Sprint Plan
Tonight (Sat evening): Fresh repo + backend setup, Prisma/SQLite database, Auth (JWT + roles), and Events CRUD/Search via TDD.

Tomorrow morning (Sun AM): Bookings, seat management, and cancellation rules via TDD, then React + Tailwind frontend core.

Tomorrow afternoon (Sun PM): Admin UI, GitHub Actions CI, screenshots, README.md (with "My AI Usage" and test report), prompts/ chat archive, and submission by 8:00 PM IST.   
Event Ticket Booking System Incubyte Assessment.pdf
+ 1

Step 1: Create the Fresh Repo & Folder Structure
Run these commands in your terminal where you want the project folder to live:

PowerShell
# Verify Node and Git are available
node -v
npm -v
git --version

# Create a brand-new repository
mkdir event-ticket-booking
cd event-ticket-booking
git init
mkdir backend, frontend, prompts
Create a .gitignore file in the root event-ticket-booking/ folder:

Code snippet
node_modules/
dist/
.env
*.db
*.db-journal
coverage/
Step 2: Initialize the Backend (Express + TypeScript + Vitest)
Move into backend/ and install the core dependencies:

PowerShell
cd backend
npm init -y
npm install express cors dotenv
npm install -D typescript tsx @types/node @types/express @types/cors vitest supertest @types/supertest
Create backend/tsconfig.json:

JSON
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "CommonJS",
    "moduleResolution": "Node",
    "outDir": "./dist",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src/**/*", "tests/**/*"],
  "exclude": ["node_modules", "dist"]
}
Open backend/package.json and replace its "scripts" block with:

JSON
"scripts": {
  "dev": "tsx watch src/server.ts",
  "build": "tsc",
  "start": "node dist/src/server.js",
  "test": "vitest run",
  "test:watch": "vitest"
}
Create the clean backend folder layout inside backend/:

PowerShell
mkdir src, src/config, src/controllers, src/middleware, src/routes, src/services, src/utils, tests
Step 3: Your First Red-Green-Refactor Cycle (GET /api/health)
We start by separating app.ts (Express app setup) from server.ts (starting the HTTP port). This lets Supertest test your API directly without port conflicts.

1. RED — Write the failing test first

Create backend/tests/health.test.ts:

TypeScript
import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app";

describe("GET /api/health", () => {
  it("returns 200 and status ok", async () => {
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok" });
  });
});
Run npm test inside backend/. Confirm it fails (Red) because src/app.ts does not exist yet.

2. GREEN — Write minimal code to pass

Create backend/src/app.ts:

TypeScript
import express from "express";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

export default app;
Create backend/src/server.ts:

TypeScript
import dotenv from "dotenv";
import app from "./app";

dotenv.config();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
Run npm test again. You should see 1 passed (Green).

3. COMMIT — Lock in the Incubyte co-author format

From the root event-ticket-booking/ folder (cd ..), make your first commit (remember: two blank lines before the Co-authored-by: trailer whenever AI assisted):   
Event Ticket Booking System Incubyte Assessment.pdf

PowerShell
cd ..
git add .
git commit -m "chore: initialize backend with TypeScript, Express, Vitest, and health endpoint`n`nSet up fresh repository structure and verified initial test suite with a TDD health check.`n`n`nCo-authored-by: Gemini <gemini@users.noreply.github.com>"
Run git log -1 to double-check that the commit message and Co-authored-by line look clean. Once npm test passes and your first commit is in, reply "done" (or paste any error you hit) and we will move straight into Step 4: Prisma + SQLite Database Schema & Auth TDD.

'node_modules' is not recognized as an internal or external command,

operable program or batch file.

You accidentally pasted the .gitignore file contents directly into your Windows terminal—those lines belong inside a file, not as commands to run.

How to fix it cleanly
Open the folder in your editor (VS Code or IntelliJ):
If you have VS Code, you can run code . from inside event-ticket-booking, or open the event-ticket-booking folder normally from your editor.

Create the .gitignore file in your editor:
Create a new file in the root event-ticket-booking folder named .gitignore (with the leading dot) and paste this inside and save:

Code snippet
node_modules/
dist/
.env
*.db
*.db-journal
coverage/
Quick folder check (since you are in Command Prompt, not PowerShell):
Run dir in your terminal. In Windows Command Prompt (cmd), commas aren't used with mkdir—if your folders ended up named backend, or frontend, with commas, delete them and run this without commas:

DOS
mkdir backend frontend prompts
Once .gitignore is saved and you have clean backend, frontend, and prompts folders, move into Step 2 (cd backend and npm init -y). Just remember to paste tsconfig.json, package.json, health.test.ts, app.ts, and server.ts into files in your editor—only run the cd, npm, mkdir, and git lines in the terminal.

Also, when you get to creating the src folders inside backend, use spaces (not commas) in Command Prompt:

DOS
mkdir src src\config src\controllers src\middleware src\routes src\services src\utils tests
Let me know once npm test passes for the health check!

'coverage' is not recognized as an internal or external command,

operable program or batch file.

You pasted the .gitignore lines into Command Prompt—coverage/ is the last line of that text, so Windows tried to run it as a program.

To avoid that, you can create .gitignore with one single terminal command instead. Make sure your terminal prompt is inside event-ticket-booking, then run this:

DOS
(echo node_modules/&echo dist/&echo .env&echo *.db&echo *.db-journal&echo coverage/) > .gitignore
Check that it worked by running:

DOS
type .gitignore
You should see the 6 lines printed back cleanly.

Next: Run These Terminal Commands Only
Stay in Command Prompt and run these to finish Step 1 & Step 2:

DOS
mkdir backend frontend prompts
cd backend
npm init -y
npm install express cors dotenv
npm install -D typescript tsx @types/node @types/express @types/cors vitest supertest @types/supertest
mkdir src src\config src\controllers src\middleware src\routes src\services src\utils tests
Once those finish installing, stop using the terminal for pasting code and open the event-ticket-booking folder in your code editor (VS Code or IntelliJ) to create the files (tsconfig.json, tests/health.test.ts, src/app.ts, src/server.ts) and update package.json.

Reply here once the npm install finishes or if you see any errors!

done

Now open the event-ticket-booking folder in your code editor (VS Code or IntelliJ) and create these files inside backend/ (paste code into the editor files, not the terminal).

1. Configure TypeScript & Scripts
Create backend/tsconfig.json:
JSON
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "CommonJS",
    "moduleResolution": "Node",
    "outDir": "./dist",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src/**/*", "tests/**/*"],
  "exclude": ["node_modules", "dist"]
}
Open backend/package.json and replace the "scripts" section with:

JSON
"scripts": {
  "dev": "tsx watch src/server.ts",
  "build": "tsc",
  "start": "node dist/src/server.js",
  "test": "vitest run",
  "test:watch": "vitest"
}
2. First TDD Cycle: Health Check (GET /api/health)
RED — Write the failing test first

Create backend/tests/health.test.ts:

TypeScript
import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app";

describe("GET /api/health", () => {
  it("returns 200 and status ok", async () => {
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok" });
  });
});
In your terminal (inside backend/), run:

DOS
npm test
It should fail (Red) because src/app.ts does not exist yet.

GREEN — Write the minimal code to pass

Create backend/src/app.ts:

TypeScript
import express from "express";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

export default app;
Create backend/src/server.ts:

TypeScript
import dotenv from "dotenv";
import app from "./app";

dotenv.config();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
Run npm test again in backend/. You should see 1 passed (Green).

3. Make Commit #1 (With AI Co-Author Trailer)
From the root event-ticket-booking folder (cd ..), stage your files and commit with the required co-author trailer:   
Event Ticket Booking System Incubyte Assessment.pdf

DOS
cd ..
git add .
git commit -m "chore: initialize backend with TypeScript, Express, Vitest, and health check" -m "Set up fresh repo structure and verified test runner with a TDD health endpoint." -m "" -m "Co-authored-by: Gemini <gemini@users.noreply.github.com>"
(Tip: You can also write commits directly in VS Code's Source Control box—just leave two blank lines before Co-authored-by: Gemini <gemini@users.noreply.github.com>.)   
Event Ticket Booking System Incubyte Assessment.pdf

Verify with git log -1. Once npm test is green and Commit #1 is in, reply "green" and we'll wire up Prisma + SQLite and start Auth TDD (register & login) right away.
[{

"resource": "/c:/Users/honey/OneDrive/Desktop/Event Ticket Booking System/event-ticket-booking/src/app.ts",

"owner": "typescript",

"code": "2307",

"severity": 8,

"message": "Cannot find module 'express' or its corresponding type declarations.",

"source": "ts",

"startLineNumber": 1,

"startColumn": 21,

"endLineNumber": 1,

"endColumn": 30,

"modelVersionId": 1,

"origin": "extHost1"

},{

"resource": "/c:/Users/honey/OneDrive/Desktop/Event Ticket Booking System/event-ticket-booking/src/app.ts",

"owner": "typescript",

"code": "2307",

"severity": 8,

"message": "Cannot find module 'cors' or its corresponding type declarations.",

"source": "ts",

"startLineNumber": 2,

"startColumn": 18,

"endLineNumber": 2,

"endColumn": 24,

"modelVersionId": 1,

"origin": "extHost1"

},{

"resource": "/c:/Users/honey/OneDrive/Desktop/Event Ticket Booking System/event-ticket-booking/src/app.ts",

"owner": "typescript",

"code": "7006",

"severity": 8,

"message": "Parameter '_req' implicitly has an 'any' type.",

"source": "ts",

"startLineNumber": 9,

"startColumn": 25,

"endLineNumber": 9,

"endColumn": 29,

"modelVersionId": 1,

"origin": "extHost1"

},{

"resource": "/c:/Users/honey/OneDrive/Desktop/Event Ticket Booking System/event-ticket-booking/src/app.ts",

"owner": "typescript",

"code": "7006",

"severity": 8,

"message": "Parameter 'res' implicitly has an 'any' type.",

"source": "ts",

"startLineNumber": 9,

"startColumn": 31,

"endLineNumber": 9,

"endColumn": 34,

"modelVersionId": 1,

"origin": "extHost1"

},{

"resource": "/c:/Users/honey/OneDrive/Desktop/Event Ticket Booking System/event-ticket-booking/src/server.ts",

"owner": "typescript",

"code": "2307",

"severity": 8,

"message": "Cannot find module 'dotenv' or its corresponding type declarations.",

"source": "ts",

"startLineNumber": 1,

"startColumn": 20,

"endLineNumber": 1,

"endColumn": 28,

"modelVersionId": 1,

"origin": "extHost1"

},{

"resource": "/c:/Users/honey/OneDrive/Desktop/Event Ticket Booking System/event-ticket-booking/src/server.ts",

"owner": "typescript",

"code": "2591",

"severity": 8,

"message": "Cannot find name 'process'. Do you need to install type definitions for node? Try `npm i --save-dev @types/node` and then add 'node' to the types field in your tsconfig.",

"source": "ts",

"startLineNumber": 6,

"startColumn": 14,

"endLineNumber": 6,

"endColumn": 21,

"modelVersionId": 1,

"origin": "extHost1"

}]

Look closely at the path in your error message:

.../event-ticket-booking/src/app.ts

Your src/ folder (with app.ts and server.ts) was created directly inside event-ticket-booking/ instead of inside event-ticket-booking/backend/. Because package.json and node_modules live inside backend/, TypeScript can't find express, cors, dotenv, or @types/node from outside that folder.

Fix it in VS Code (30 seconds)
In the VS Code left sidebar (Explorer), make sure your files sit inside backend/ so your folder tree matches this exactly:

Plaintext
event-ticket-booking/
├── .gitignore
├── frontend/
├── prompts/
└── backend/
    ├── node_modules/
    ├── package.json
    ├── tsconfig.json
    ├── src/
    │   ├── app.ts
    │   └── server.ts
    └── tests/
        └── health.test.ts
Drag app.ts and server.ts into backend/src/, drag health.test.ts into backend/tests/, and drag tsconfig.json into backend/ (if it's also outside). Then delete the extra empty src (and tests) folders sitting directly under event-ticket-booking/.

Run the test from backend/:

Right-click the backend folder in VS Code → click Open in Integrated Terminal.

Run:

DOS
npm test
All six red TypeScript errors should disappear immediately once those files are inside backend/. Let me know when npm test shows 1 passed!

[{

"resource": "/c:/Users/honey/OneDrive/Desktop/Event Ticket Booking System/event-ticket-booking/backend/tsconfig.json",

"owner": "typescript",

"severity": 8,

"message": "Option 'moduleResolution=node10' is deprecated and will stop functioning in TypeScript 7.0. Specify compilerOption '\"ignoreDeprecations\": \"6.0\"' to silence this error.\n Visit https://aka.ms/ts6 for migration information.",

"source": "ts",

"startLineNumber": 5,

"startColumn": 25,

"endLineNumber": 5,

"endColumn": 31,

"origin": "extHost1"

},{

"resource": "/c:/Users/honey/OneDrive/Desktop/Event Ticket Booking System/event-ticket-booking/backend/tsconfig.json",

"owner": "typescript",

"severity": 8,

"message": "The common source directory of 'tsconfig.json' is './src'. The 'rootDir' setting must be explicitly set to this or another path to adjust your output's file layout.\n Visit https://aka.ms/ts6 for migration information.",

"source": "ts",

"startLineNumber": 6,

"startColumn": 5,

"endLineNumber": 6,

"endColumn": 13,

"origin": "extHost1"

}]

Good news—all the module errors are gone, which means your files are now in backend/. These two new errors are just TypeScript 6.0 being strict about two settings in tsconfig.json.

1. Update backend/tsconfig.json
Replace the entire contents of backend/tsconfig.json with this:

JSON
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "CommonJS",
    "moduleResolution": "Node",
    "ignoreDeprecations": "6.0",
    "rootDir": ".",
    "outDir": "./dist",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src/**/*", "tests/**/*"],
  "exclude": ["node_modules", "dist"]
}
2. Quick Check on health.test.ts
Make sure health.test.ts is also inside backend/tests/ (not left outside in the root folder).

3. Run the Test
In your terminal inside backend/, run:

DOS
npm test
Once it shows 1 passed (green), make your first Git commit from the root event-ticket-booking folder and reply "green" so we can set up Prisma + SQLite and start Auth TDD!

[{

"resource": "/c:/Users/honey/OneDrive/Desktop/Event Ticket Booking System/event-ticket-booking/backend/tsconfig.json",

"owner": "typescript",

"severity": 8,

"message": "Option 'moduleResolution=node10' is deprecated and will stop functioning in TypeScript 7.0. Specify compilerOption '\"ignoreDeprecations\": \"6.0\"' to silence this error.\n Visit https://aka.ms/ts6 for migration information.",

"source": "ts",

"startLineNumber": 5,

"startColumn": 25,

"endLineNumber": 5,

"endColumn": 31,

"modelVersionId": 1,

"origin": "extHost1"

}]

Replace the entire contents of backend/tsconfig.json with this TypeScript 6-compatible config, then press Ctrl + S to save:

JSON
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "CommonJS",
    "moduleResolution": "bundler",
    "types": ["node"],
    "rootDir": ".",
    "outDir": "./dist",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src/**/*", "tests/**/*"],
  "exclude": ["node_modules", "dist"]
}
Switching "moduleResolution" from "Node" (deprecated in TypeScript 6) to "bundler" removes that deprecation error completely without forcing .js extensions on your imports, and "types": ["node"] ensures process and other Node globals resolve cleanly.

(If VS Code still shows a stale red line right after saving, press Ctrl + Shift + P, type TypeScript: Restart TS Server, and hit Enter.)

Now run this inside the backend folder:

DOS
npm test
Reply with the output (or "green" once it passes) so we can make Commit #1 and jump straight into Prisma + SQLite and Auth TDD.

[{

"resource": "/c:/Users/honey/OneDrive/Desktop/Event Ticket Booking System/event-ticket-booking/backend/tsconfig.json",

"owner": "typescript",

"severity": 8,

"message": "Option 'moduleResolution=node10' is deprecated and will stop functioning in TypeScript 7.0. Specify compilerOption '\"ignoreDeprecations\": \"6.0\"' to silence this error.\n Visit https://aka.ms/ts6 for migration information.",

"source": "ts",

"startLineNumber": 5,

"startColumn": 25,

"endLineNumber": 5,

"endColumn": 31,

"modelVersionId": 1,

"origin": "extHost1"

}]

Line 5 of backend/tsconfig.json still has "Node" in it—the file hasn't been updated or saved yet (which is why the exact same node10 error is still pointing at line 5, characters 25–31).

Fix it in 3 quick steps:

In VS Code, click backend/tsconfig.json in the left sidebar (double-check that it is the one inside backend, not a second copy outside).

Press Ctrl + A, press Backspace, and paste this exact config:

JSON
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "CommonJS",
    "moduleResolution": "bundler",
    "types": ["node"],
    "rootDir": ".",
    "outDir": "./dist",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src/**/*", "tests/**/*"],
  "exclude": ["node_modules", "dist"]
}
Press Ctrl + S to save (make sure the white dot next to tsconfig.json on the editor tab disappears).

Then run npm test in your backend terminal and paste the terminal output here—once health.test.ts turns green, we will immediately move on to Prisma + SQLite and Auth!

tests/health.test.ts (1 test | 1 failed) 13ms

× GET /api/health > returns 200 and status ok 11ms

→ Cannot read properties of undefined (reading 'address')



⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯



FAIL tests/health.test.ts > GET /api/health > returns 200 and status ok

TypeError: Cannot read properties of undefined (reading 'address')

❯ Test.serverAddress node_modules/supertest/lib/test.js:175:22

❯ new Test node_modules/supertest/lib/test.js:163:14

❯ Object.obj.<computed> [as get] node_modules/supertest/index.js:45:18

❯ tests/health.test.ts:7:41

5| describe("GET /api/health", () => {

6| it("returns 200 and status ok", async () => {

7| const response = await request(app).get("/api/health");

| ^

8|

9| expect(response.status).toBe(200);



⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯





Test Files 1 failed (1)

Tests 1 failed (1)

Start at 19:24:00

Duration 1.31s (transform 174ms, setup 0ms, collect 464ms, tests 13ms, environment 0ms, prepare 370ms)

Vitest is now running cleanly—the only reason that test failed is that app imported from ../src/app evaluated to undefined. That happens when backend/src/app.ts is either empty, unsaved, or missing export default app;.

Fix It Right Now
Open backend/src/app.ts in VS Code and make sure it contains this exact code:

TypeScript
import express from "express";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

export default app;
Press Ctrl + S to save (check that the white unsaved dot on the tab disappears).

Run the test again from backend/:

DOS
npm test
Once it shows 1 passed, run Commit #1 from the root event-ticket-booking folder (cd ..) and reply "green" so we can immediately set up Prisma + SQLite and start Auth TDD:

DOS
cd ..
git add .
git commit -m "chore: initialize backend with TypeScript, Express, Vitest, and health check" -m "Set up fresh repo structure and verified test runner with a TDD health endpoint." -m "" -m "Co-authored-by: Gemini <gemini@users.noreply.github.com>"
done done

You stopped this response


✓ tests/health.test.ts (1 test) 60ms

✓ GET /api/health > returns 200 and status ok 58ms



Test Files 1 passed (1)

Tests 1 passed (1)

Start at 19:24:59

Duration 1.42s (transform 140ms, setup 0ms, collect 564ms, tests 60ms, environment 0ms, prepare 358ms)

Your first test is green—great job! Before adding the database, make sure Commit #1 is saved (if you haven't run it yet) from the root event-ticket-booking folder:

DOS
cd ..
git add .
git commit -m "chore: initialize backend with TypeScript, Express, Vitest, and health check" -m "Set up fresh repo structure and verified test runner with a TDD health endpoint." -m "" -m "Co-authored-by: Gemini <gemini@users.noreply.github.com>"
Now let's set up SQLite + Prisma and install our authentication packages so we can jump straight into Auth TDD.

Step 1: Install Database & Auth Packages
Make sure your terminal is inside event-ticket-booking\backend> (cd backend), then run:

DOS
npm install @prisma/client@6 bcryptjs jsonwebtoken
npm install -D prisma@6 @types/bcryptjs @types/jsonwebtoken
(We pin Prisma to v6 and use bcryptjs so everything works reliably on Windows without needing C++ build tools or hitting Prisma 8 RC breaking changes.)

Step 2: Create the Database Schema & Config Files
In VS Code, create/update these files inside backend/:

1. Create backend/.env (ignored by Git):

Code snippet
DATABASE_URL="file:./dev.db"
JWT_SECRET="dev-jwt-secret-change-me"
PORT=5000
2. Create backend/.env.example (committed to Git so reviewers know what env vars are needed):

Code snippet
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-jwt-secret-here"
PORT=5000
3. Create backend/prisma/schema.prisma (create a prisma folder inside backend first):

Code snippet
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model User {
  id        String    @id @default(uuid())
  name      String
  email     String    @unique
  password  String
  role      String    @default("USER") // "USER" or "ADMIN"
  createdAt DateTime  @default(now())
  bookings  Booking[]
}

model Event {
  id             String    @id @default(uuid())
  eventCode      String    @unique
  name           String
  venue          String
  category       String
  dateTime       DateTime
  ticketPrice    Float
  seatsAvailable Int
  createdAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt
  bookings       Booking[]
}

model Booking {
  id         String   @id @default(uuid())
  userId     String
  eventId    String
  tickets    Int
  totalPrice Float
  bookedAt   DateTime @default(now())
  status     String   @default("confirmed") // "confirmed" or "cancelled"

  user  User  @relation(fields: [userId], references: [id], onDelete: Cascade)
  event Event @relation(fields: [eventId], references: [id], onDelete: Cascade)
}
4. Create backend/src/config/prisma.ts (single shared database client):

TypeScript
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default prisma;
5. Create backend/vitest.config.ts (prevents parallel test files from locking SQLite):

TypeScript
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    fileParallelism: false,
  },
});
Step 3: Run the Migration & Verify
In your terminal inside event-ticket-booking\backend>, run:

DOS
npx prisma migrate dev --name init
npm test
You should see Prisma create prisma/dev.db and prisma/migrations/..., generate the client, and npm test stay green.

Once that succeeds, make Commit #2 from the root event-ticket-booking folder:

DOS
cd ..
git add .
git commit -m "chore: configure Prisma ORM with SQLite schema for User, Event, and Booking" -m "Defined relational schema with unique constraints for email and eventCode, and configured sequential Vitest execution." -m "" -m "Co-authored-by: Gemini <gemini@users.noreply.github.com>"
Reply "db ready" (or paste any error) and we'll move straight into Auth TDD (POST /api/auth/register & POST /api/auth/login)!

fatal: not a git repository (or any of the parent directories): .git

Either git init wasn't run inside event-ticket-booking, or cd .. moved you one folder too far up (into Event Ticket Booking System).

Fix It in 30 Seconds
Check where your terminal is right now:
Run dir in your terminal.

Your prompt should end with \event-ticket-booking>, and dir should list backend, frontend, prompts, and .gitignore.

If your prompt ends with \Event Ticket Booking System> instead, run:

DOS
cd event-ticket-booking
Initialize Git inside event-ticket-booking:

DOS
git init
git branch -M main
git status
(Quick check: make sure node_modules is not listed under Untracked files—your .gitignore should keep it hidden.)

Make Commit #1:

DOS
git add .
git commit -m "chore: initialize backend with TypeScript, Express, Vitest, and health check" -m "Set up fresh repo structure and verified test runner with a TDD health endpoint." -m "" -m "Co-authored-by: Gemini <gemini@users.noreply.github.com>"
Once that commits cleanly, run cd backend and move into the Prisma + SQLite setup from the previous message—reply "db ready" once npx prisma migrate dev --name init finishes!
Let's run one clean Red → Green → Commit cycle.

Step 1 (RED): Write the Failing Auth Tests First
Create backend/tests/auth.test.ts:

TypeScript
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
Run npm test inside backend/ right now. Confirm the 5 new tests fail (RED) with 404s.

Step 2 (GREEN): Implement Clean SOLID Auth Layers
Create these 5 files inside backend/src/:

1. backend/src/utils/AppError.ts (custom operational error class):

TypeScript
export class AppError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}
2. backend/src/middleware/errorHandler.ts (centralized error formatting):

TypeScript
import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError";

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  console.error(err);
  res.status(500).json({ error: "Internal server error" });
}
3. backend/src/services/auth.service.ts (business logic, hashing, JWT):

TypeScript
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../config/prisma";
import { AppError } from "../utils/AppError";

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

function getJwtSecret(): string {
  return process.env.JWT_SECRET || "dev-jwt-secret-change-me";
}

function signToken(payload: { userId: string; role: string }): string {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: "7d" });
}

export class AuthService {
  async register(input: RegisterInput) {
    const name = input.name?.trim();
    const email = input.email?.trim().toLowerCase();
    const password = input.password;

    if (!name || !email || !email.includes("@")) {
      throw new AppError("Valid name and email are required", 400);
    }

    if (!password || password.length < 6) {
      throw new AppError("Password must be at least 6 characters long", 400);
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new AppError("A user with this email already exists", 409);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: "USER",
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    const token = signToken({ userId: user.id, role: user.role });
    return { token, user };
  }

  async login(input: LoginInput) {
    const email = input.email?.trim().toLowerCase();
    const password = input.password;

    if (!email || !password) {
      throw new AppError("Email and password are required", 400);
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new AppError("Invalid email or password", 401);
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new AppError("Invalid email or password", 401);
    }

    const token = signToken({ userId: user.id, role: user.role });
    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
    };
  }
}

export const authService = new AuthService();
4. backend/src/controllers/auth.controller.ts (thin HTTP handler):

TypeScript
import { Request, Response, NextFunction } from "express";
import { authService } from "../services/auth.service";

export async function register(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await authService.register(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function login(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await authService.login(req.body);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}
5. backend/src/routes/auth.routes.ts:

TypeScript
import { Router } from "express";
import { register, login } from "../controllers/auth.controller";

const router = Router();

router.post("/register", register);
router.post("/login", login);

export default router;
6. Update backend/src/app.ts to mount /api/auth and the error handler:

TypeScript
import "dotenv/config";
import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes";
import { errorHandler } from "./middleware/errorHandler";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/auth", authRoutes);

app.use(errorHandler);

export default app;
Step 3: Run Tests & Commit
In backend/, run:

DOS
npm test
You should see 6 passed (health.test.ts + 5 tests in auth.test.ts).

Once all 6 are green, move to the root event-ticket-booking folder (cd ..) and commit with the required AI co-author trailer:   
Event Ticket Booking System Incubyte Assessment.pdf

DOS
cd ..
git add .
git commit -m "feat: implement JWT user registration and login with TDD" -m "Added AppError, centralized error handler, AuthService with bcrypt hashing and JWT signing, and integration tests for /api/auth/register and /api/auth/login." -m "" -m "Co-authored-by: Gemini <gemini@users.noreply.github.com>"
Reply with "6 passed" (or paste any error) when done—if you still have 5 minutes left after this, we'll drop in the requireAuth / requireAdmin middleware right before bed!
