// A few sample tests so you can check your work. The grader runs more hidden tests.
import { describe, test, expect, beforeEach } from "bun:test";
import request from "supertest";
import { app } from "../src/app.js";
import { resetStore } from "../src/store.js";

const api = () => request(app);

beforeEach(() => resetStore());

describe("Sample tests", () => {
  test("POST /api/books returns 201 with the new book", async () => {
    const res = await api()
      .post("/api/books")
      .send({ title: "Wings of Fire", author: "A. P. J. Abdul Kalam", year: 1999 });
    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      id: 1,
      title: "Wings of Fire",
      author: "A. P. J. Abdul Kalam",
      year: 1999,
      available: true,
      borrowedBy: null,
    });
  });

  test("POST /api/books returns 400 with details when title is missing", async () => {
    const res = await api().post("/api/books").send({ author: "Ruskin Bond", year: 1980 });
    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe("Validation failed");
    expect(res.body.error.details.map((d) => d.path)).toContain("title");
  });

  test("GET /api/books returns data and meta when there are no books", async () => {
    const res = await api().get("/api/books");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ data: [], meta: { page: 1, limit: 10, total: 0, totalPages: 0 } });
  });

  test("borrowing an already borrowed book returns 409", async () => {
    await api().post("/api/books").send({ title: "The Guide", author: "R. K. Narayan", year: 1958 });
    await api().post("/api/members").send({ name: "A", email: "a@example.com" });
    await api().post("/api/members").send({ name: "B", email: "b@example.com" });
    await api().post("/api/books/1/borrow").send({ memberId: 1 });
    const res = await api().post("/api/books/1/borrow").send({ memberId: 2 });
    expect(res.status).toBe(409);
    expect(res.body.error.message).toBe("Book is already borrowed");
  });

  test("an unknown route returns 404 JSON with message Route not found", async () => {
    const res = await api().get("/api/authors");
    expect(res.status).toBe(404);
    expect(res.body.error.message).toBe("Route not found");
  });
});
