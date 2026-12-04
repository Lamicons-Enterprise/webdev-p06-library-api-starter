import { Router } from "express";
import { store } from "../store.js";
import { parse, createBookSchema, updateBookSchema, listBooksSchema, borrowSchema } from "../validation.js";
import { HttpError } from "../errors.js";

const router = Router();

// GET /api/books?author=&available=&q=&sort=&page=&limit=
// Responds 200 with { data: [...books], meta: { page, limit, total, totalPages } }
router.get("/", (req, res) => {
  // TODO: validate req.query, filter, search, sort, then paginate
  throw new Error("Not implemented");
});

// GET /api/books/:id -> 200 book, or 404 "Book not found"
router.get("/:id", (req, res) => {
  // TODO
  throw new Error("Not implemented");
});

// POST /api/books -> 201 new book { id, title, author, year, available: true, borrowedBy: null }
router.post("/", (req, res) => {
  // TODO
  throw new Error("Not implemented");
});

// PATCH /api/books/:id -> 200 updated book
router.patch("/:id", (req, res) => {
  // TODO
  throw new Error("Not implemented");
});

// DELETE /api/books/:id -> 204 (no body), 409 if the book is borrowed
router.delete("/:id", (req, res) => {
  // TODO
  throw new Error("Not implemented");
});

// POST /api/books/:id/borrow  body { memberId } -> 200 updated book
router.post("/:id/borrow", (req, res) => {
  // TODO: check order: book exists, body valid, member exists,
  // book not already borrowed, member holds fewer than 3 books
  throw new Error("Not implemented");
});

// POST /api/books/:id/return -> 200 updated book, 409 if it was not borrowed
router.post("/:id/return", (req, res) => {
  // TODO
  throw new Error("Not implemented");
});

export default router;
