import { z } from "zod";
import { HttpError } from "./errors.js";

// TODO: book schema for POST /api/books
//   title: string, trimmed, 1-200 characters
//   author: string, trimmed, 1-100 characters
//   year: whole number (not a string) from 1000 to 2100
export const createBookSchema = z.object({});

// TODO: schema for PATCH /api/books/:id
//   same rules as above, every field optional,
//   but the body must contain at least one of title, author, year
export const updateBookSchema = z.object({});

// TODO: schema for the query string of GET /api/books
//   author, q: optional strings
//   available: optional, only "true" or "false"
//   sort: optional, one of "title", "-title", "year", "-year"
//   page: whole number >= 1, default 1 (query values are strings, so convert them)
//   limit: whole number from 1 to 50, default 10
export const listBooksSchema = z.object({});

// TODO: schema for POST /api/members
//   name: string, trimmed, 1-100 characters
//   email: valid email, trimmed and saved in lowercase
export const createMemberSchema = z.object({});

// TODO: schema for POST /api/books/:id/borrow
//   memberId: positive whole number
export const borrowSchema = z.object({});

// Parses `data` with `schema` and returns the clean data.
// On failure it must throw new HttpError(400, "Validation failed", details)
// where details = [{ path: "title", message: "..." }, ...] (one item per zod issue).
export function parse(schema, data) {
  // TODO
  throw new Error("Not implemented");
}
