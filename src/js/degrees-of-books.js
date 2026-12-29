/**
 * Connects the search form to the books.
 *
 * https://google.github.io/styleguide/jsguide.html
 */

import {
  goodreadsBooks,
  loadGoodreadsBooks,
  searchBooksByTitle,
} from "./load-and-search-books.js";
import { suggestBooksWhileTyping } from "./suggest-books-while-typing.js";

const loadingMessage = document.querySelector("#loadingMessage");
const searchForm = document.querySelector("#searchForm");
const startBookTitle = document.querySelector("#startBookTitle");
const endBookTitle = document.querySelector("#endBookTitle");
const statusMessage = document.querySelector("#statusMessage");

/**
 * Finds the two books after Connect is clicked.
 *
 * @param {SubmitEvent} event What happened in the form.
 */
function connectBooks(event) {
  event.preventDefault();
  // Closest match
  const startBook = searchBooksByTitle(startBookTitle.value)[0];
  const endBook = searchBooksByTitle(endBookTitle.value)[0];

  if (!startBook) {
    statusMessage.value = `No book matches "${startBookTitle.value}".`;
    return;
  }

  if (!endBook) {
    statusMessage.value = `No book matches "${endBookTitle.value}".`;
    return;
  }

  statusMessage.value = `Found "${startBook.title}" and "${endBook.title}".`;
}

searchForm.addEventListener("submit", connectBooks);

try {
  await loadGoodreadsBooks();
} catch (error) {
  loadingMessage.textContent = "The books could not be loaded.";
  throw error;
}

suggestBooksWhileTyping(startBookTitle);
suggestBooksWhileTyping(endBookTitle);

loadingMessage.hidden = true;
searchForm.hidden = false;
statusMessage.value = `Pick two of ${goodreadsBooks.size.toLocaleString()} books.`;
