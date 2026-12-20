# Notes & Task API

**Student:** Anusha | **Domain:** Backend
**Live link:** _add your Render URL here after deploying_ (the free Render tier sleeps when idle, so the first request can take about 30-60 seconds)

## 1. Overview
A REST API for creating and managing notes and tasks. Each note has a title, content, status and priority. The list endpoint supports filtering, searching, sorting and pagination. It is built as a first production-pattern backend project.

## 2. Tech stack
- Node.js 20.19+ (ES modules), Express 5
- MongoDB (Atlas) with Mongoose 9
- express-validator 7 for request validation
- dotenv for configuration
- Jest 30, Supertest and mongodb-memory-server for tests
- nodemon for development

## 3. Features
- [x] Server with `/health` check and MongoDB connection via environment variables
- [x] Full CRUD for notes (create, read one, read all, update, delete)
- [x] Request validation (body, route params and query params) with clear 400 messages
- [x] One central error middleware with a consistent JSON error shape
- [x] Filtering by `status` and `priority`
- [x] Sorting by any allowed field, ascending or descending
- [x] Pagination with `page` and `limit`
- [x] Text search on title and content (user input is regex-escaped)
- [x] Jest + Supertest tests
- [x] Postman collection (`postman_collection.json`)

## 4. Project structure
```
src/
  config/        database connection
  models/        Mongoose schema
  controllers/   route logic
  routes/        Express routers
  middleware/    validation, 404 handler, error handler
  utils/         ApiError, regex escaping
  app.js         Express app (used by the server and by tests)
  server.js      loads env, connects DB, starts listening
tests/           Jest + Supertest tests
```

## 5. Getting started
1. `git clone <your-repo-url>`
2. `cd notes-task-api && npm install`
3. Copy `.env.example` to `.env` and fill in the values
4. `npm run dev` (or `npm start` for production)

The API runs on `http://localhost:5000`. Import `postman_collection.json` into Postman to try every endpoint.

## 6. Environment variables
| Name | What it is |
| --- | --- |
| `PORT` | Port the server listens on (default 5000) |
| `MONGO_URI` | MongoDB connection string, for example from MongoDB Atlas |
| `NODE_ENV` | `development` or `production` (production hides internal error details) |

## 7. API reference
| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| GET | `/health` | No | Health check |
| POST | `/api/notes` | No | Create a note (`title` required; optional `content`, `status`, `priority`) |
| GET | `/api/notes` | No | List notes with filter, search, sort and pagination |
| GET | `/api/notes/:id` | No | Get one note |
| PATCH | `/api/notes/:id` | No | Update one or more fields of a note |
| DELETE | `/api/notes/:id` | No | Delete a note |

**Values:** `status` is `pending`, `in-progress` or `completed`. `priority` is `low`, `medium` or `high`.

**List query parameters:** `status`, `priority`, `search`, `sort` (comma separated, prefix `-` for descending; allowed: `createdAt`, `updatedAt`, `title`, `status`, `priority`), `page` (default 1), `limit` (default 10, max 100).

Example: `GET /api/notes?status=pending&priority=high&sort=-createdAt&page=1&limit=10`

**Success response**
```json
{ "success": true, "data": { "_id": "...", "title": "Finish project", "status": "pending", "priority": "high" } }
```
The list response also includes `count`, `total`, `page`, `limit` and `totalPages`.

**Error response** (same shape for every error)
```json
{ "success": false, "message": "Validation failed", "errors": [{ "field": "title", "message": "Title is required" }] }
```

| Status | Meaning |
| --- | --- |
| 200 | OK |
| 201 | Note created |
| 400 | Invalid body, ID or query parameter, or malformed JSON |
| 404 | Note or route not found |
| 500 | Unexpected server error |

## 8. Tests
```
npm test
```
`tests/validation.test.js` checks routing and input validation. `tests/notes.test.js` tests CRUD, filtering, sorting, pagination and search against an in-memory MongoDB (downloaded automatically on the first run, so it needs internet access once).

## 9. Known limitations
- No authentication yet, so all notes are public.
- No rate limiting.
- The free hosting tier sleeps when idle, so the first request after a pause is slow.
