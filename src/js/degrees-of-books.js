/**
 * Connects the search form to the books, the shortest paths, and the graph.
 *
 * https://google.github.io/styleguide/jsguide.html
 */

import {
  goodreadsBooks,
  loadGoodreadsBooks,
  searchBooksByTitle,
} from "./load-and-search-books.js";
import { showShortestPathsGraph } from "./shortest-paths-graph.js";
import { findShortestPaths } from "./find-shortest-paths.js";
import { suggestBooksWhileTyping } from "./suggest-books-while-typing.js";

const loadingMessage = document.querySelector("#loadingMessage");
const searchForm = document.querySelector("#searchForm");
const startBookTitle = document.querySelector("#startBookTitle");
const endBookTitle = document.querySelector("#endBookTitle");
const aboutButton = document.querySelector("#aboutButton");
const aboutDialog = document.querySelector("#aboutDialog");
const instructionsButton = document.querySelector("#instructionsButton");
const instructionsDialog = document.querySelector("#instructionsDialog");
const statusMessage = document.querySelector("#statusMessage");
const shortestPathsGraph = document.querySelector("#shortestPathsGraph");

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
 * Shows the two books in the URL.
 *
 * https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams
 */
function showBooksInWebAddress() {
  const webAddressParameters = new URLSearchParams(location.search);
  const startBook = goodreadsBooks.get(webAddressParameters.get("start"));
  const endBook = goodreadsBooks.get(webAddressParameters.get("end"));
  shortestPathsGraph.hidden = true;

  if (!startBook || !endBook) {
    searchForm.reset();
    document.title = "Degrees of Books";
    statusMessage.value = `Pick two of ${goodreadsBooks.size.toLocaleString()} books.`;
    return;
  }

  startBookTitle.value = startBook.title;
  endBookTitle.value = endBook.title;
  document.title = `${startBook.title} to ${endBook.title}`;
  const shortestPaths = findShortestPaths(startBook, endBook);

  if (!shortestPaths) {
    statusMessage.value = "No path connects these books.";
    return;
  }

  showDegreesApart(startBook, endBook, shortestPaths.degrees);
  shortestPathsGraph.hidden = false;
  showShortestPathsGraph(shortestPaths);
}

/**
 * Puts the two books in the URL after Connect is clicked.
 *
 * This way each search has a link that can be shared.
 * https://developer.mozilla.org/en-US/docs/Web/API/History_API/Working_with_the_History_API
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

  history.pushState(
    null,
    "",
    `?start=${startBook.bookId}&end=${endBook.bookId}`,
  );
  showBooksInWebAddress();
}

/**
 * Opens the About dialog.
 */
function openAboutDialog() {
  aboutDialog.showModal();
}

/**
 * Opens the Instructions dialog.
 */
function openInstructionsDialog() {
  instructionsDialog.showModal();
}

searchForm.addEventListener("submit", connectBooks);
aboutButton.addEventListener("click", openAboutDialog);
instructionsButton.addEventListener("click", openInstructionsDialog);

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
showBooksInWebAddress();
addEventListener("popstate", showBooksInWebAddress);
