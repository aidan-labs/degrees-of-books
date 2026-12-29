/**
 * Shows suggestions below a search box.
 *
 * Awesomplete handles a lot.
 * https://github.com/nudeui/awesomplete
 */

import { searchBooksByTitle } from "./load-and-search-books.js";

/**
 * Suggests books while the user types in a search box.
 *
 * @param {HTMLInputElement} searchBox The search box.
 */
export function suggestBooksWhileTyping(searchBox) {
  const awesomplete = new Awesomplete(searchBox, {
    minChars: 1,
    filter: keepEverySuggestion,
    sort: false,
    item: createSuggestionElement,
    replace: putTitleInSearchBox,
  });

  function suggestBooks() {
    const suggestions = [];

    for (const book of searchBooksByTitle(searchBox.value)) {
      suggestions.push({ label: book.title, value: book });
    }

    awesomplete.list = suggestions;
  }

  searchBox.addEventListener("input", suggestBooks);
}

/**
 * Keeps every suggestion.
 *
 * https://projects.verou.me/awesomplete/#extend
 *
 * @returns {boolean} Always true.
 */
function keepEverySuggestion() {
  return true;
}

/**
 * Creates the image and title of one suggestion.
 *
 * @this {Awesomplete}
 * @param {object} suggestion Has the book as its value.
 * @param {string} typedText What the user typed.
 * @param {number} suggestionNumber Where it is in the list.
 * @returns {HTMLLIElement} The element.
 */
function createSuggestionElement(suggestion, typedText, suggestionNumber) {
  const book = suggestion.value;
  const image = document.createElement("img");
  const title = document.createElement("span");
  const suggestionElement = Awesomplete.ITEM.call(
    this,
    "",
    "",
    suggestionNumber,
  );
  suggestionElement.className = "book-suggestion";
  image.className = "book-cover";
  image.alt = "";
  title.textContent = book.title;

  // Some books do not have a cover
  if (book.imageAddress !== "") {
    image.src = book.imageAddress;
  }

  suggestionElement.append(image, title);
  return suggestionElement;
}

/**
 * Puts the title of the chosen suggestion in the search box.
 *
 * @this {Awesomplete}
 * @param {object} suggestion Has the book as its value.
 */
function putTitleInSearchBox(suggestion) {
  this.input.value = suggestion.value.title;
}
