/**
 * Loads the books.
 *
 * https://cseweb.ucsd.edu/~jmcauley/datasets/goodreads.html
 */

const NUMBER_OF_FILES = 12;

// Each book by its Goodreads book ID
export const goodreadsBooks = new Map();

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
