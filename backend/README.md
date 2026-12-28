# MemLab Backend (Sprint 2)

This folder contains the initial Express REST API for MemLab.

## Requirements
- Node.js 20 or newer
- PostgreSQL 14 or newer

## Setup
1. Open a terminal in this `backend` folder.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Update `DATABASE_URL` and set a long random `JWT_SECRET`.
5. Create a PostgreSQL database named `memlab`.
6. Run `database/schema.sql` in that database.
7. Run `npm run dev`.

The API starts at `http://localhost:5000`.

## Endpoints
- `GET /` - API welcome message
- `GET /api/health` - health check
- `POST /api/algorithms/run` - run a memory allocation algorithm
- `POST /api/auth/register` - register a user
- `POST /api/auth/login` - log in and receive a JWT
- `POST /api/simulations` - save a simulation (JWT required)
- `GET /api/simulations` - list the signed-in user's simulations (JWT required)
- `GET /api/simulations/:id` - get one of the signed-in user's simulations (JWT required)

## Example algorithm request
Send JSON to `POST /api/algorithms/run`:

{
  "algorithm": "first_fit",
  "blocks": [100, 500, 200, 300, 600],
  "processes": [212, 417, 112, 426]
}

Supported algorithm values: `first_fit`, `best_fit`, `worst_fit`, `next_fit`.

## Tests
Run `npm test` to execute the algorithm unit tests.

## Important notes
- Never commit your real `.env` file or database password.
- The algorithm endpoint currently uses a JavaScript implementation of the four algorithms so the API can be tested independently. Connecting the API to the existing C++ executables is a later integration task.
- This is a development starter. Before public deployment, add rate limiting, stronger validation, HTTPS, and production secrets management.
