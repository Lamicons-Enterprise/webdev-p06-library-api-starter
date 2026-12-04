import express from "express";
import booksRouter from "./routes/books.js";
import membersRouter from "./routes/members.js";
import { notFoundHandler, errorHandler } from "./middleware/errorHandler.js";

// Export the app WITHOUT calling listen(). server.js starts it; the tests use it directly.
export const app = express();

app.use(express.json());

app.use("/api/books", booksRouter);
app.use("/api/members", membersRouter);

// TODO: add GET /api/debug/error as an async handler that throws
//   new Error("Something broke in the database layer")
// so you can check that your error handler hides the real message.

// TODO: register notFoundHandler and then errorHandler (order matters, both after the routes)

export default app;
