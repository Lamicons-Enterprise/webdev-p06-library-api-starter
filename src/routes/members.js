import { Router } from "express";
import { store } from "../store.js";
import { parse, createMemberSchema } from "../validation.js";
import { HttpError } from "../errors.js";

const router = Router();

// GET /api/members -> 200 array of members
router.get("/", (req, res) => {
  // TODO
  throw new Error("Not implemented");
});

// POST /api/members -> 201 { id, name, email }, 409 "Email already registered"
router.post("/", (req, res) => {
  // TODO
  throw new Error("Not implemented");
});

// GET /api/members/:id -> 200 member, or 404 "Member not found"
router.get("/:id", (req, res) => {
  // TODO
  throw new Error("Not implemented");
});

// GET /api/members/:id/books -> 200 array of books this member holds now
router.get("/:id/books", (req, res) => {
  // TODO
  throw new Error("Not implemented");
});

export default router;
