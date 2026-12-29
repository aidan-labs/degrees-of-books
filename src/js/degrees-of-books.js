/**
 * Connects the search form to the books.
 *
 * https://google.github.io/styleguide/jsguide.html
 */

import { goodreadsBooks, loadGoodreadsBooks } from "./load-and-search-books.js";

const loadingMessage = document.querySelector("#loadingMessage");
const searchForm = document.querySelector("#searchForm");
const statusMessage = document.querySelector("#statusMessage");

try {
  await loadGoodreadsBooks();
} catch (error) {
  loadingMessage.textContent = "The books could not be loaded.";
  throw error;
}

loadingMessage.hidden = true;
searchForm.hidden = false;
statusMessage.value = `Pick two of ${goodreadsBooks.size.toLocaleString()} books.`;
