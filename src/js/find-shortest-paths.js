/**
 * Finds every shortest path between two books.
 */

/**
 * Searches from both books at the same time until the two searches meet.
 *
 * @param {object} startBook The book to start from.
 * @param {object} endBook The book to end at.
 * @returns {object | null} The number of degrees, the books on the shortest
 *     paths, and the connections between them, or null if there is no path.
 */
export function findShortestPaths(startBook, endBook) {
  const searchFromStart = createSearch(startBook);
  const searchFromEnd = createSearch(endBook);
  let meetingBooks = findMeetingBooks(searchFromStart, searchFromEnd);

  while (meetingBooks.length === 0) {
    let search = searchFromStart;
    let otherSearch = searchFromEnd;

    if (
      searchFromEnd.furthestBooks.length < searchFromStart.furthestBooks.length
    ) {
      search = searchFromEnd;
      otherSearch = searchFromStart;
    }

    if (search.furthestBooks.length === 0) {
      return null;
    }

    searchOneDegreeFurther(search);
    meetingBooks = findMeetingBooks(search, otherSearch);
  }

  return collectShortestPaths(searchFromStart, searchFromEnd, meetingBooks);
}

/**
 * Creates a search that has only found the book it starts from.
 *
 * @param {object} book The book to search from.
 * @returns {object} The degrees of each book that was found, and the books
 *     that were found last.
 */
function createSearch(book) {
  const degreesByBook = new Map();
  degreesByBook.set(book, 0);
  return { degreesByBook: degreesByBook, furthestBooks: [book] };
}

/**
 * Finds the books where the two searches meet.
 *
 * @param {object} search The search that was continued last.
 * @param {object} otherSearch The other search.
 * @returns {object[]} The books that both searches found.
 */
function findMeetingBooks(search, otherSearch) {
  const meetingBooks = [];

  for (const book of search.furthestBooks) {
    if (otherSearch.degreesByBook.has(book)) {
      meetingBooks.push(book);
    }
  }

  return meetingBooks;
}

/**
 * Searches the books that are similar to the furthest books so far.
 *
 * @param {object} search One of the two searches.
 */
function searchOneDegreeFurther(search) {
  const nextFurthestBooks = [];

  for (const book of search.furthestBooks) {
    const degrees = search.degreesByBook.get(book) + 1;

    for (const similarBook of book.similarBooks) {
      if (!search.degreesByBook.has(similarBook)) {
        search.degreesByBook.set(similarBook, degrees);
        nextFurthestBooks.push(similarBook);
      }
    }
  }

  search.furthestBooks = nextFurthestBooks;
}

/**
 * Collects the books and connections on every shortest path.
 *
 * @param {object} searchFromStart The search from the start book.
 * @param {object} searchFromEnd The search from the end book.
 * @param {object[]} meetingBooks The books that both searches found.
 * @returns {object} The number of degrees, the books, and the connections.
 */
function collectShortestPaths(searchFromStart, searchFromEnd, meetingBooks) {
  const degreesToMeetingBook = searchFromStart.degreesByBook.get(
    meetingBooks[0],
  );
  const degreesFromMeetingBook = searchFromEnd.degreesByBook.get(
    meetingBooks[0],
  );
  const degrees = degreesToMeetingBook + degreesFromMeetingBook;
  const pathsToStart = followPathsBack(searchFromStart, meetingBooks);
  const pathsToEnd = followPathsBack(searchFromEnd, meetingBooks);
  const booksOnGraph = new Map();
  const connections = [];

  for (const book of pathsToStart.books) {
    const degreesFromStart = searchFromStart.degreesByBook.get(book);
    booksOnGraph.set(book, createBookOnGraph(book, degreesFromStart));
  }

  for (const book of pathsToEnd.books) {
    if (!booksOnGraph.has(book)) {
      const degreesFromStart = degrees - searchFromEnd.degreesByBook.get(book);
      booksOnGraph.set(book, createBookOnGraph(book, degreesFromStart));
    }
  }

  // https://d3js.org/d3-force/link
  for (const connection of pathsToStart.connections) {
    connections.push({
      source: booksOnGraph.get(connection.closerBook),
      target: booksOnGraph.get(connection.furtherBook),
    });
  }

  for (const connection of pathsToEnd.connections) {
    connections.push({
      source: booksOnGraph.get(connection.furtherBook),
      target: booksOnGraph.get(connection.closerBook),
    });
  }

  return {
    degrees: degrees,
    books: Array.from(booksOnGraph.values()),
    connections: connections,
  };
}

/**
 * Creates a book for the graph.
 *
 * The graph adds positions to it, so it is separate from the book itself.
 *
 * @param {object} book A book from loadGoodreadsBooks.
 * @param {number} degreesFromStart The degrees between it and the start book.
 * @returns {object} The book for the graph.
 */
function createBookOnGraph(book, degreesFromStart) {
  return {
    bookId: book.bookId,
    title: book.title,
    degreesFromStart: degreesFromStart,
  };
}

/**
 * Follows every shortest path from where the searches met back to one book.
 *
 * @param {object} search One of the two searches.
 * @param {object[]} meetingBooks The books that both searches found.
 * @returns {object} The books on the paths and the connections between them.
 */
function followPathsBack(search, meetingBooks) {
  const books = new Set(meetingBooks);
  const connections = [];

  for (const book of books) {
    const closerDegrees = search.degreesByBook.get(book) - 1;

    for (const similarBook of new Set(book.similarBooks)) {
      if (search.degreesByBook.get(similarBook) === closerDegrees) {
        books.add(similarBook);
        connections.push({ closerBook: similarBook, furtherBook: book });
      }
    }
  }

  return { books: books, connections: connections };
}

/**
 * Follows the connections from one book back to the start and on to the end.
 *
 * Any book on the graph works, because each one is on a shortest path.
 *
 * @param {object} book The book that the path has to go through.
 * @param {object[]} connections From findShortestPaths.
 * @returns {object[]} The books on the path, from the start to the end.
 */
export function chooseShortestPathThroughBook(book, connections) {
  const path = [book];
  let previousBook = findPreviousBook(book, connections);
  let nextBook = findNextBook(book, connections);

  while (previousBook) {
    path.unshift(previousBook);
    previousBook = findPreviousBook(previousBook, connections);
  }

  while (nextBook) {
    path.push(nextBook);
    nextBook = findNextBook(nextBook, connections);
  }

  return path;
}

/**
 * Finds a book that is one degree closer to the start.
 *
 * @param {object} book A book on the graph.
 * @param {object[]} connections From findShortestPaths.
 * @returns {object | null} The book, or null at the start.
 */
function findPreviousBook(book, connections) {
  for (const connection of connections) {
    if (connection.target === book) {
      return connection.source;
    }
  }

  return null;
}

/**
 * Finds a book that is one degree closer to the end.
 *
 * @param {object} book A book on the graph.
 * @param {object[]} connections From findShortestPaths.
 * @returns {object | null} The book, or null at the end.
 */
function findNextBook(book, connections) {
  for (const connection of connections) {
    if (connection.source === book) {
      return connection.target;
    }
  }

  return null;
}
