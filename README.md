# Project 6: Library REST API

## Overview

You will build the backend for a small college library: a REST API made with Express 5. Librarians can add books, register members, and record when a member borrows or returns a book. Data is kept in memory (plain JavaScript arrays), so you can focus on routes, validation, status codes and error handling. A database comes in the next module.

The hidden tests send real HTTP requests to your `app` using supertest, so status codes, JSON shapes and error messages must match this page exactly.

## Setup

1. Download the starter ZIP from this page and unzip it.
2. Open the folder in VS Code and run `bun install` in the terminal.
3. Run `bun test`. You will see 5 sample tests failing. They pass once your code is correct.
4. To try the API by hand, run `bun run dev`. The server starts on `http://localhost:3000` (set `PORT` to change it). Use Postman, Thunder Client or curl.

Starter files:

```text
src/app.js                    creates and exports the Express app (no listen)
src/server.js                 starts the server (complete)
src/store.js                  in-memory arrays + resetStore() (complete)
src/errors.js                 HttpError class and helpers (complete)
src/validation.js             zod schemas + parse() helper (TODO)
src/routes/books.js           book routes (TODO)
src/routes/members.js         member routes (TODO)
src/middleware/errorHandler.js  404 handler + error handler (TODO)
tests/sample.test.js          5 sample tests
```

You can add more files inside `src/` if you like, but keep `src/app.js` and `src/store.js` with their exports.

## Requirements

### 1. App and store

1. `src/app.js` must export the Express app as a named export: `export const app = express();`. Do **not** call `app.listen()` in `app.js`. (`server.js` does that.)
2. Use `express.json()` so routes can read JSON bodies.
3. `src/store.js` exports `store` and `resetStore()`. `resetStore()` removes all books and members and starts ids from 1 again. The tests call it before every test.
4. Book ids and member ids are whole numbers starting at 1, each with its own counter (first book is `1`, first member is `1`).

### 2. Data shapes

A book in every response looks like this:

```json
{ "id": 1, "title": "The Guide", "author": "R. K. Narayan", "year": 1958, "available": true, "borrowedBy": null }
```

- `available` is `true` when the book is on the shelf, `false` when someone has borrowed it.
- `borrowedBy` is the member's id while borrowed, otherwise `null`.

A member looks like this:

```json
{ "id": 1, "name": "Priya Sharma", "email": "priya@example.com" }
```

### 3. Error format

Every error response is JSON in this shape:

```json
{ "error": { "message": "Book not found" } }
```

Validation errors (status 400) also have a `details` array, with one item per problem. `path` is the field name (use `issue.path.join(".")` from zod):

```json
{
  "error": {
    "message": "Validation failed",
    "details": [{ "path": "title", "message": "Invalid input: expected string, received undefined" }]
  }
}
```

The tests check `error.message` exactly, and for validation errors they check that `details` contains the right `path`. The text of each detail `message` is not checked, so zod's default messages are fine.

### 4. Validation rules (use zod 4)

| Where | Field | Rule |
|---|---|---|
| POST /api/books | `title` | string, spaces at both ends trimmed, 1 to 200 characters |
| POST /api/books | `author` | string, trimmed, 1 to 100 characters |
| POST /api/books | `year` | a number (not a string), whole number, 1000 to 2100 |
| PATCH /api/books/:id | `title`, `author`, `year` | same rules, all optional, but at least one of them must be sent |
| POST /api/members | `name` | string, trimmed, 1 to 100 characters |
| POST /api/members | `email` | valid email, trimmed, saved in lowercase |
| POST /api/books/:id/borrow | `memberId` | a positive whole number |
| GET /api/books query | `page` | whole number, at least 1, default 1 |
| GET /api/books query | `limit` | whole number, 1 to 50, default 10 |
| GET /api/books query | `available` | only `true` or `false` if given |
| GET /api/books query | `sort` | only `title`, `-title`, `year`, `-year` if given |

- Save the trimmed values (`"  Clean Code  "` is saved as `"Clean Code"`).
- Extra fields in the body are ignored. A client cannot set `id`, `available` or `borrowedBy`.
- Any rule broken means status 400 with message `Validation failed` and `details`.

### 5. API table

| Method | Path | Body / query | Success | Errors |
|---|---|---|---|---|
| GET | `/api/books` | query: `author`, `available`, `q`, `sort`, `page`, `limit` | 200 `{ data: [books], meta: { page, limit, total, totalPages } }` | 400 `Validation failed` |
| GET | `/api/books/:id` | none | 200 book | 404 `Book not found` |
| POST | `/api/books` | `{ title, author, year }` | 201 new book | 400 `Validation failed` |
| PATCH | `/api/books/:id` | any of `{ title, author, year }` | 200 updated book | 404 `Book not found`, 400 `Validation failed` |
| DELETE | `/api/books/:id` | none | 204, empty body | 404 `Book not found`, 409 `Cannot delete a borrowed book` |
| POST | `/api/books/:id/borrow` | `{ memberId }` | 200 updated book | 404 `Book not found`, 400 `Validation failed`, 404 `Member not found`, 409 `Book is already borrowed`, 409 `Borrow limit reached` |
| POST | `/api/books/:id/return` | none | 200 updated book | 404 `Book not found`, 409 `Book is not borrowed` |
| GET | `/api/members` | none | 200 array of members (in id order) | none |
| POST | `/api/members` | `{ name, email }` | 201 new member | 400 `Validation failed`, 409 `Email already registered` |
| GET | `/api/members/:id` | none | 200 member | 404 `Member not found` |
| GET | `/api/members/:id/books` | none | 200 array of books this member holds now | 404 `Member not found` |
| GET | `/api/debug/error` | none | never succeeds | 500 `Internal server error` |
| any | any other path | | | 404 `Route not found` |

All error bodies use the shape `{ "error": { "message": "..." } }` from section 3.

### 6. Books

1. `POST /api/books` creates a book with `available: true` and `borrowedBy: null`.
2. `GET /api/books/:id`, `PATCH /api/books/:id` and `DELETE /api/books/:id` return 404 `Book not found` when no book has that id. An id that is not a number (like `/api/books/abc`) is also 404 `Book not found`.
3. `PATCH` changes only the fields sent and returns the full updated book. If the body has none of `title`, `author`, `year` (for example `{}`), return 400 `Validation failed`.
4. `DELETE` returns status 204 with no body. A borrowed book cannot be deleted: 409 `Cannot delete a borrowed book`.

### 7. Listing, filtering, search, sorting and pagination (GET /api/books)

Steps, in this order:

1. **Filter.** `author` keeps books whose author equals the given name, ignoring case. It must be the full name: `?author=r. k. narayan` matches `R. K. Narayan`, but `?author=Narayan` matches nothing. `available=true` keeps books on the shelf, `available=false` keeps borrowed books.
2. **Search.** `q` keeps books whose title **or** author contains the text, ignoring case. `?q=the` matches `The Guide`.
3. All given filters are combined (a book must match every one).
4. **Sort.** No `sort` means id order (oldest first). `title` sorts A to Z ignoring case, `-title` Z to A, `year` oldest first, `-year` newest first. Books with the same value stay in id order.
5. **Paginate.** Skip `(page - 1) * limit` books and return the next `limit` books.
6. `meta.total` is the number of books after filtering (before pagination). `meta.totalPages` is `Math.ceil(total / limit)`, so it is `0` when there are no books. A page after the last one returns `data: []` with the same `meta` rules.

### 8. Members

1. `POST /api/members` trims the name and saves the email trimmed and in lowercase.
2. Emails are unique ignoring case. If `PRIYA@example.com` is sent when `priya@example.com` exists, return 409 `Email already registered`.
3. `GET /api/members/:id/books` returns the books that member is holding right now (in id order). Returned books are not included.

### 9. Borrow and return

`POST /api/books/:id/borrow` checks in this order and stops at the first problem:

1. Book exists, else 404 `Book not found`.
2. Body is valid (`memberId` is a positive whole number), else 400 `Validation failed`.
3. Member exists, else 404 `Member not found`.
4. Book is available, else 409 `Book is already borrowed`.
5. The member holds fewer than 3 books, else 409 `Borrow limit reached`.

On success set `available: false`, `borrowedBy: memberId` and return the book with status 200.

`POST /api/books/:id/return` returns 404 `Book not found` for an unknown book, 409 `Book is not borrowed` if the book is already available, and otherwise sets `available: true`, `borrowedBy: null` and returns the book with status 200.

### 10. 404 handler and error handler

1. Any request that matches no route returns 404 `{ "error": { "message": "Route not found" } }` as JSON (not the default Express HTML page).
2. A body with broken JSON (for example `{"title": "Oops",`) returns 400 `{ "error": { "message": "Invalid JSON" } }`. `express.json()` passes an error with `err.type === "entity.parse.failed"` to your error handler.
3. Add `GET /api/debug/error` as an `async` route that throws `new Error("Something broke in the database layer")`. Your error handler must answer 500 with exactly `{ "error": { "message": "Internal server error" } }`. Never send the real message or the stack trace to the client. You may log it with `console.error`.
4. In Express 5, errors thrown inside `async` handlers reach the error handler on their own. You do not need `try/catch` in every route.

## Examples

**Create a book**

```text
POST /api/books
{ "title": "  Wings of Fire ", "author": "A. P. J. Abdul Kalam", "year": 1999 }
```

```text
201 Created
{ "id": 1, "title": "Wings of Fire", "author": "A. P. J. Abdul Kalam", "year": 1999, "available": true, "borrowedBy": null }
```

**Validation error**

```text
POST /api/books
{ "title": "Gitanjali", "author": "Rabindranath Tagore", "year": "1910" }
```

```text
400 Bad Request
{ "error": { "message": "Validation failed", "details": [ { "path": "year", "message": "Invalid input: expected number, received string" } ] } }
```

**List with search and pagination.** Suppose these books were added in this order (ids 1 to 6): The Guide (R. K. Narayan, 1958), Malgudi Days (R. K. Narayan, 1943), Wings of Fire (A. P. J. Abdul Kalam, 1999), Clean Code (Robert C. Martin, 2008), The White Tiger (Aravind Adiga, 2008), Five Point Someone (Chetan Bhagat, 2004).

```text
GET /api/books?page=2&limit=2
200 OK
{ "data": [ { "id": 3, "title": "Wings of Fire", ... }, { "id": 4, "title": "Clean Code", ... } ],
  "meta": { "page": 2, "limit": 2, "total": 6, "totalPages": 3 } }

GET /api/books?q=the&limit=1&page=2
200 OK
{ "data": [ { "id": 5, "title": "The White Tiger", ... } ],
  "meta": { "page": 2, "limit": 1, "total": 2, "totalPages": 2 } }

GET /api/books?sort=-year
ids in this order: 4, 5, 6, 3, 1, 2   (4 and 5 are both 2008, so they stay in id order)

GET /api/books?limit=51
400 Bad Request
{ "error": { "message": "Validation failed", "details": [ { "path": "limit", "message": "..." } ] } }
```

**Borrow and return**

```text
POST /api/members        { "name": "Priya Sharma", "email": "Priya@Example.com" }
201 Created              { "id": 1, "name": "Priya Sharma", "email": "priya@example.com" }

POST /api/books/1/borrow { "memberId": 1 }
200 OK                   { "id": 1, "title": "The Guide", ..., "available": false, "borrowedBy": 1 }

POST /api/books/1/borrow { "memberId": 1 }
409 Conflict             { "error": { "message": "Book is already borrowed" } }

POST /api/books/1/return
200 OK                   { "id": 1, "title": "The Guide", ..., "available": true, "borrowedBy": null }

POST /api/books/1/return
409 Conflict             { "error": { "message": "Book is not borrowed" } }
```

**Errors**

```text
GET /api/authors          404  { "error": { "message": "Route not found" } }
GET /api/books/abc        404  { "error": { "message": "Book not found" } }
DELETE /api/books/1       204  (empty body)
GET /api/debug/error      500  { "error": { "message": "Internal server error" } }
```

**Try it with curl**

```bash
curl -X POST http://localhost:3000/api/books \
  -H "Content-Type: application/json" \
  -d '{"title":"The Guide","author":"R. K. Narayan","year":1958}'
curl "http://localhost:3000/api/books?author=r.%20k.%20narayan&sort=year"
```

## Grading

There are 45 hidden tests. They import `app` from `src/app.js` and `resetStore` from `src/store.js`, call `resetStore()` before each test, and send requests with supertest.

| Group | Tests | What is checked |
|---|---|---|
| Books: create, read, update, delete | 13 | 201/200/204 responses, trimming, ignored fields, validation details, 404 and 409 cases |
| Listing | 14 | default list and meta, author/available/q filters, combined filters, pagination and meta, sorting, 400 for bad query values |
| Members | 5 | create with lowercase email, validation, duplicate email 409, list, get by id |
| Borrow and return | 9 | borrow, return, 404/400/409 cases, 3-book limit, member's books |
| Errors and setup | 4 | JSON 404 for unknown routes, invalid JSON, 500 hides details, `resetStore` |

Score = tests passed / 45 × 100. You need 60% to pass.

Common reasons for a bad status:

- **clone_failed**: the grader could not clone your repo. It is private or the URL is wrong. Make the repo public and check the URL.
- **merge_failed**: your repo could not be combined with the test files. Keep the starter's folder layout and do not add a file named `tests`, `test` or `__tests__`.
- **install_failed**: `bun install` failed. This is rare, because the grader replaces your `package.json` with its own copy. Submit again; if it repeats, contact support.
- **run_failed**: no test report was produced. Usually `src/app.js` or a file it imports has a syntax error, `src/app.js` does not export `app` by name (`export const app = express();`), `src/app.js` / `src/store.js` was renamed or moved, or your code imports a package that is not in the starter `package.json`. The grader installs only those packages, so adding one to your `package.json` does not help.
- **timeout** / **memory_limit_exceeded**: your code got stuck (an infinite loop, or a request that never sends a response) or used too much memory.
- Many tests fail at once: usually the error shape is wrong (`{ message }` instead of `{ error: { message } }`) or a status code is off (200 instead of 201).

## Submission

1. Push your project to a **public** GitHub repository. Keep the same folder layout and file names.
2. Do not add npm packages and do not rename exported names (`app`, `store`, `resetStore`).
3. Do not commit `node_modules` (the `.gitignore` already skips it).
4. Submit the repository URL on LamiCons. You can submit again after fixing failures.

## How to run

```bash
bun install          # install packages (same versions as the grader)
bun test             # run the sample tests in tests/
bun run dev          # start the API on http://localhost:3000 (restarts on file change)
```

`bun run dev` runs `bun --watch src/server.js`, so the server restarts when you save a file. Set `PORT=4000` before the command to use another port. Try the routes with Postman, Thunder Client or curl.

## How to submit

1. Push this folder to a **public** GitHub repository.
2. Keep the same file names and folder layout. Do not rename `src/app.js`, `src/store.js` or their exports.
3. Do not add npm packages. The grader uses its own `package.json`, so extra packages will not be installed.
4. Submit the repository URL on LamiCons. The grader deletes your `tests/` folder and runs its own hidden tests.
