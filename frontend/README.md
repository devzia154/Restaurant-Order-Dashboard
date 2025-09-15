# Restaunax, Real Time Order Management Dashboard

A minimal full stack app for the technical assessment.  
Backend, Node.js with Express, Prisma, MySQL, Socket.io.  
Frontend, React with Vite, Material UI.

## Quick start, copy and run

```bash
# open two terminals, one for backend, one for frontend

# terminal A, backend
cd backend
npm i
cp .env.example .env         # create env file
# open backend/.env and set DATABASE_URL as shown below
npm run prisma:generate
npm run prisma:migrate
npm run seed
npm run dev                  # API at http://localhost:4000

# terminal B, frontend
cd frontend
npm i
npm run dev                  # Web at http://localhost:5173
