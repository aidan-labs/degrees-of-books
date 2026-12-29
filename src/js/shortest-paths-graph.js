/**
 * Shows the shortest paths as a force-directed graph.
 *
 * https://github.com/vasturiano/force-graph
 */

import { chooseShortestPathThroughBook } from "./find-shortest-paths.js";

const NARROWEST_WIDTH_FROM_LEFT_TO_RIGHT = 600;

// How close a click or tap has to be to a book in pixels
// https://gist.github.com/vijithassar/405130b3efe978d005c0ce6516da670c
const MAXIMUM_CLICK_DISTANCE = 30;

const graphElement = document.querySelector("#shortestPathsGraph");
const forceGraph = new ForceGraph(graphElement);
let shortestPaths = { degrees: 0, books: [], connections: [] };
let chosenPath = [];
let layout;

/**
 * Shows every shortest path between two books.
 *
 * @param {object} newShortestPaths What findShortestPaths returned.
 */
export function showShortestPathsGraph(newShortestPaths) {
  shortestPaths = newShortestPaths;
  chosenPath = chooseShortestPathThroughBook(
    shortestPaths.books[0],
    shortestPaths.connections,
  );
  createTitles();
  showWholeGraph();
}

/**
 * Positions the books, and undoes any zooming and moving.
 */
function showWholeGraph() {
  // The element has no size while it is hidden
  if (graphElement.hidden) {
    return;
  }

  positionBooks();
  // If this is exactly 1 force-graph zooms by itself
  forceGraph.zoom(1.0001);
  forceGraph.centerAt(layout.width / 2, layout.height / 2);
}

/**
 * Creates a link to Goodreads for the title of each book.
 */
function createTitles() {
  for (const titleLink of graphElement.querySelectorAll("a")) {
    titleLink.remove();
  }

  for (const book of shortestPaths.books) {
    book.titleLink = document.createElement("a");
    book.titleLink.className = "book-title";
    book.titleLink.textContent = book.title;
    book.titleLink.title = book.title;
    book.titleLink.href = `https://www.goodreads.com/book/show/${book.bookId}`;
    book.titleLink.target = "_blank";
    graphElement.append(book.titleLink);
  }
}

/**
 * Positions the books with forces, in the size of the element.
 *
 * A force-directed graph.
 */
function positionBooks() {
  const width = graphElement.clientWidth;
  const height = graphElement.clientHeight;

  // On a phone the titles do not fit next to each other
  const isTall = height > width || width < NARROWEST_WIDTH_FROM_LEFT_TO_RIGHT;
  let longerSide = width;
  let shorterSide = height;
  // Leaves space for the titles of the start and end books
  let margin = 100;

  if (isTall) {
    longerSide = height;
    shorterSide = width;
    margin = 24;
  }

  // The same book twice is 0 degrees apart
  const distanceBetweenDegrees =
    (longerSide - 2 * margin) / Math.max(shortestPaths.degrees, 1);
  layout = {
    width: width,
    height: height,
    isTall: isTall,
    distanceBetweenDegrees: distanceBetweenDegrees,
  };

  function findLayerPosition(book) {
    return margin + book.degreesFromStart * distanceBetweenDegrees;
  }

  function choosePathStrength(book) {
    if (chosenPath.includes(book)) {
      return 0.7;
    }

    return 0.05;
  }

  // Keeps every book on the screen
  // https://gist.github.com/mbostock/1129492
  function keepBooksOnScreen() {
    for (const book of shortestPaths.books) {
      if (isTall) {
        book.x = keepBetween(book.x, 8, width - 8);
        book.y = keepBetween(book.y, margin, height - margin);
      } else {
        book.x = keepBetween(book.x, margin, width - margin);
        book.y = keepBetween(book.y, 8, height - 8);
      }
    }
  }

  // One force pulls each book to the layer of its degrees
  // The other pulls the chosen path into a line, with space for titles on a phone
  // https://d3js.org/d3-force/position
  let layerForce = d3.forceX(findLayerPosition);
  let chosenPathForce = d3.forceY(height / 2);

  if (isTall) {
    layerForce = d3.forceY(findLayerPosition);
    chosenPathForce = d3.forceX(width / 3);
  }

  layerForce.strength(1);
  chosenPathForce.strength(choosePathStrength);
  forceGraph.d3Force("layer", layerForce);
  forceGraph.d3Force("chosen-path", chosenPathForce);
  forceGraph.d3Force("screen", keepBooksOnScreen);

  // Pushes the books apart
  // https://d3js.org/d3-force/many-body
  const repulsion = Math.min(
    300,
    (0.035 * shorterSide ** 2) / shortestPaths.books.length,
  );
  forceGraph.d3Force("charge").strength(-repulsion);

  // Pulls connected books together like a spring
  // https://d3js.org/d3-force/link
  forceGraph.d3Force("link").distance(distanceBetweenDegrees);

  forceGraph.width(width);
  forceGraph.height(height);
  // This also starts the forces again
  forceGraph.graphData({
    nodes: shortestPaths.books,
    links: shortestPaths.connections,
  });
}

/**
 * Keeps a number between two others.
 *
 * @param {number} number The number.
 * @param {number} minimum The smallest it can be.
 * @param {number} maximum The largest it can be.
 * @returns {number} The closest number that is allowed.
 */
function keepBetween(number, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, number));
}

/**
 * Chooses the color of a book.
 *
 * @param {object} book A book on the graph.
 * @returns {string} Black on the chosen path, or else gray.
 */
function chooseBookColor(book) {
  if (chosenPath.includes(book)) {
    return "#000000";
  }

  return "#aaaaaa";
}

/**
 * Chooses the size of a book.
 *
 * https://github.com/vasturiano/force-graph#node-styling
 *
 * @param {object} book A book on the graph.
 * @returns {number} Larger for the start and end books.
 */
function chooseBookSize(book) {
  const isStartOrEnd =
    book.degreesFromStart === 0 ||
    book.degreesFromStart === shortestPaths.degrees;

  if (isStartOrEnd) {
    // A radius of 7 pixels
    return (7 / 4) ** 2;
  }

  return 1;
}

/**
 * Finds out if a connection is on the chosen path.
 *
 * @param {object} connection A connection on the graph.
 * @returns {boolean} True if both of its books are.
 */
function isOnChosenPath(connection) {
  return (
    chosenPath.includes(connection.source) &&
    chosenPath.includes(connection.target)
  );
}

/**
 * Chooses the color of a connection.
 *
 * @param {object} connection A connection on the graph.
 * @returns {string} Black on the chosen path, or else light gray.
 */
function chooseConnectionColor(connection) {
  if (isOnChosenPath(connection)) {
    return "#000000";
  }

  return "#dddddd";
}

/**
 * Chooses the width of a connection.
 *
 * @param {object} connection A connection on the graph.
 * @returns {number} The width in pixels.
 */
function chooseConnectionWidth(connection) {
  if (isOnChosenPath(connection)) {
    return 2;
  }

  return 1;
}

/**
 * Places each title, every time that force-graph draws the books.
 */
function placeTitles() {
  for (const book of shortestPaths.books) {
    const { x, y } = forceGraph.graph2ScreenCoords(book.x, book.y);
    const titleStyle = book.titleLink.style;
    titleStyle.display = "none";

    if (chosenPath.includes(book)) {
      titleStyle.display = "";
    }

    if (layout.isTall) {
      // To the right of the book
      titleStyle.maxWidth = `${layout.width * 0.6}px`;
      titleStyle.textAlign = "left";
      titleStyle.transform = `translate(${x + 12}px, ${y}px) translate(0, -50%)`;
    } else {
      // Below the book
      titleStyle.maxWidth = `${Math.min(layout.distanceBetweenDegrees - 8, 200)}px`;
      titleStyle.textAlign = "center";
      titleStyle.transform = `translate(${x}px, ${y + 10}px) translate(-50%, 0)`;
    }
  }
}

/**
 * Changes the black path to go through the book that is closest to the click.
 *
 * Connected Papers also highlights the shortest path to the dot picked.
 * https://www.connectedpapers.com
 *
 * @param {PointerEvent} event Where the mouse or finger is.
 */
function clickBook(event) {
  // A title opens Goodreads instead
  if (event.target.closest("a")) {
    return;
  }

  const graphPosition = graphElement.getBoundingClientRect();
  // https://github.com/vasturiano/force-graph#utility
  const { x, y } = forceGraph.screen2GraphCoords(
    event.clientX - graphPosition.x,
    event.clientY - graphPosition.y,
  );
  let closestBook;
  let closestDistance = MAXIMUM_CLICK_DISTANCE;

  for (const book of shortestPaths.books) {
    const distance = Math.hypot(book.x - x, book.y - y);

    if (distance < closestDistance) {
      closestBook = book;
      closestDistance = distance;
    }
  }

  if (closestBook) {
    chosenPath = chooseShortestPathThroughBook(
      closestBook,
      shortestPaths.connections,
    );
    positionBooks();
  }
}

forceGraph.minZoom(0.5);
forceGraph.maxZoom(8);
forceGraph.d3Force("center", null);
forceGraph.cooldownTicks(300);
forceGraph.nodeColor(chooseBookColor);
forceGraph.nodeVal(chooseBookSize);
forceGraph.linkColor(chooseConnectionColor);
forceGraph.linkWidth(chooseConnectionWidth);
forceGraph.onRenderFramePost(placeTitles);
graphElement.addEventListener("click", clickBook);

// Shows the graph again when its size changes
const resizeObserver = new ResizeObserver(showWholeGraph);
resizeObserver.observe(graphElement);
