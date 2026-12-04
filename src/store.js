// In-memory store. Data lives only while the server process runs. This file is complete.
export const store = {
  books: [],
  members: [],
  nextBookId: 1,
  nextMemberId: 1,
};

// Clears all data and restarts ids from 1. The tests call this before every test.
export function resetStore() {
  store.books = [];
  store.members = [];
  store.nextBookId = 1;
  store.nextMemberId = 1;
}
