/**
 * Loads the books and searches them.
 *
 * https://cseweb.ucsd.edu/~jmcauley/datasets/goodreads.html
 */

const NUMBER_OF_FILES = 12;
const MAXIMUM_NUMBER_OF_RESULTS = 10;

// Each book by its Goodreads book ID
export const goodreadsBooks = new Map();

// Every title
let titleList = "";

/**
 * Loads every book and connects the similar ones.
 */
export async function loadGoodreadsBooks() {
  for (let fileNumber = 1; fileNumber <= NUMBER_OF_FILES; fileNumber++) {
    const response = await fetch(`src/data/goodreads-books-${fileNumber}.json`);

    if (!response.ok) {
      throw new Error(`${response.url} responded with ${response.status}`);
    }

    const file = await response.json();

    for (const book of file.books) {
      goodreadsBooks.set(book.book_id, {
        bookId: book.book_id,
        title: book.title,
        imageAddress: book.image_url,
        similarBookIds: book.similar_books,
        similarBooks: [],
      });
    }
  }

  connectSimilarBooks();
  titleList = createTitleList();
}

/**
 * Connects two books if either one lists the other as similar.
 *
 * This makes an undirected graph.
 */
function connectSimilarBooks() {
  for (const book of goodreadsBooks.values()) {
    for (const similarBookId of book.similarBookIds) {
      const similarBook = goodreadsBooks.get(similarBookId);
      book.similarBooks.push(similarBook);
      similarBook.similarBooks.push(book);
    }

    book.similarBookIds = null;
  }
}

/**
 * Normalizes text.
 *
 * @param {string} text A title or what the user typed.
 * @returns {string} The text to compare.
 */
function simplifyText(text) {
  return text.trim().toLowerCase().replaceAll("’", "'");
}

/**
 * Compares two books so that the one with the shorter title goes first.
 *
 * @param {object} firstBook A book.
 * @param {object} secondBook Another book.
 * @returns {number} Less than 0 if the first book goes first.
 */
function compareTitleLengths(firstBook, secondBook) {
  return firstBook.title.length - secondBook.title.length;
}

/**
 * Creates one long text with every title.
 *
 * @returns {string} The text.
 */
function createTitleList() {
  const books = Array.from(goodreadsBooks.values());
  const lines = [""];
  books.sort(compareTitleLengths);

  for (const book of books) {
    lines.push(`${simplifyText(book.title)}\t${book.bookId}`);
  }

  lines.push("");
  return lines.join("\n");
}

/**
 * Finds the books with titles that are closest to what the user typed.
 *
 * @param {string} typedText What the user typed.
 * @returns {object[]} Titles that start with the text and then titles that
 *     have it anywhere.
 */
export function searchBooksByTitle(typedText) {
  const simplifiedText = simplifyText(typedText);
  const matchingBooks = [];

  if (simplifiedText !== "") {
    // Each title starts after a new line
    addMatchingBooks(`\n${simplifiedText}`, matchingBooks);
    addMatchingBooks(simplifiedText, matchingBooks);
  }

  return matchingBooks;
}

/**
 * Adds the books that match until there are enough.
 *
 * @param {string} textToFind The text to find.
 * @param {object[]} matchingBooks The books so far.
 */
function addMatchingBooks(textToFind, matchingBooks) {
  let position = titleList.indexOf(textToFind);

  while (position !== -1 && matchingBooks.length < MAXIMUM_NUMBER_OF_RESULTS) {
    const lineStart = titleList.lastIndexOf("\n", position) + 1;
    const titleEnd = titleList.indexOf("\t", lineStart);
    const lineEnd = titleList.indexOf("\n", lineStart);
    const book = goodreadsBooks.get(titleList.slice(titleEnd + 1, lineEnd));

    if (position < titleEnd && !matchingBooks.includes(book)) {
      matchingBooks.push(book);
    }

    position = titleList.indexOf(textToFind, lineEnd);
  }
}
