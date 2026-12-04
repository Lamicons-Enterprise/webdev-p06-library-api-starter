// This file is complete. Throw these errors from your routes, for example:
//   throw new HttpError(404, "Book not found");
//   throw conflict("Book is already borrowed");
export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export const notFound = (message) => new HttpError(404, message);
export const conflict = (message) => new HttpError(409, message);
