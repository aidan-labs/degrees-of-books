/**
 * Shows the shortest paths as a force-directed graph.
 *
 * https://github.com/vasturiano/force-graph
 */

const graphElement = document.querySelector("#shortestPathsGraph");
const forceGraph = new ForceGraph(graphElement);
let shortestPaths = { degrees: 0, books: [], connections: [] };

/**
 * Shows every shortest path between two books.
 *
 * @param {object} newShortestPaths What findShortestPaths returned.
 */
export function showShortestPathsGraph(newShortestPaths) {
  shortestPaths = newShortestPaths;
  showWholeGraph();
}

/**
 * Draws the books in the size of the element.
 */
function showWholeGraph() {
  // The element has no size while it is hidden
  if (graphElement.hidden) {
    return;
  }

  forceGraph.width(graphElement.clientWidth);
  forceGraph.height(graphElement.clientHeight);
  forceGraph.graphData({
    nodes: shortestPaths.books,
    links: shortestPaths.connections,
  });
}

forceGraph.minZoom(0.5);
forceGraph.maxZoom(8);

// Shows the graph again when its size changes
const resizeObserver = new ResizeObserver(showWholeGraph);
resizeObserver.observe(graphElement);
