/**
 * Connects the search form to the books and the shortest paths.
 *
 * https://google.github.io/styleguide/jsguide.html
 */

import {
  goodreadsBooks,
  loadGoodreadsBooks,
  searchBooksByTitle,
} from "./load-and-search-books.js";
import { findShortestPaths } from "./find-shortest-paths.js";
import { suggestBooksWhileTyping } from "./suggest-books-while-typing.js";

const loadingMessage = document.querySelector("#loadingMessage");
const searchForm = document.querySelector("#searchForm");
const startBookTitle = document.querySelector("#startBookTitle");
const endBookTitle = document.querySelector("#endBookTitle");
const statusMessage = document.querySelector("#statusMessage");

/**
 * Shows how many degrees apart the two books are.
 *
 * @param {object} startBook The book to start from.
 * @param {object} endBook The book to end at.
 * @param {number} degrees The degrees between the two books.
 */
function showDegreesApart(startBook, endBook, degrees) {
  const degreesApart = document.createElement("strong");
  degreesApart.textContent = `${degrees} degrees apart`;

  if (degrees === 1) {
    degreesApart.textContent = "1 degree apart";
  }

  statusMessage.value = `${startBook.title} and ${endBook.title} are `;
  statusMessage.append(degreesApart, ".");
}

/**
 * Connects the two books after Connect is clicked.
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

  const shortestPaths = findShortestPaths(startBook, endBook);
  statusMessage.value = "No path connects these books.";

  if (shortestPaths) {
    showDegreesApart(startBook, endBook, shortestPaths.degrees);
  }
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
