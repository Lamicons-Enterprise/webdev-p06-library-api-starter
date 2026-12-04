import { HttpError } from "../errors.js";

// Runs when no route matched.
// TODO: respond 404 with { error: { message: "Route not found" } }
export function notFoundHandler(req, res) {
  throw new Error("Not implemented");
}

// Central error handler (4 arguments). Express 5 sends errors from sync and async handlers here.
// TODO:
//   HttpError         -> err.status with { error: { message, details } } (details only if present)
//   broken JSON body  -> 400 { error: { message: "Invalid JSON" } }  (err.type === "entity.parse.failed")
//   anything else     -> 500 { error: { message: "Internal server error" } } (never send err.message or stack)
export function errorHandler(err, req, res, next) {
  next(err);
}
