# Degrees of Books

Find the shortest path between any two books through the books that Goodreads readers found similar.

## How the Website Works

First, `src/js/load-and-search-books.js` loads the books in `src/data/` and searches them by title. `src/js/suggest-books-while-typing.js` shows those books below the search boxes. Then `src/js/find-shortest-paths.js` finds every shortest path between the two books. And then lastly, `src/js/shortest-paths-graph.js` shows those paths as a graph. `src/js/degrees-of-books.js` connects them all. It uses a bidirectional search.

## Set Up

From the root of the repository run:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Data

This project uses data from the [UCSD Goodreads Book Graph dataset](https://cseweb.ucsd.edu/~jmcauley/datasets/goodreads.html), specifically the _Detailed book graph_ (`goodreads_books.json.gz`).

To fit the data for this use-case I made `scripts/process_goodreads_books.py` whch merges the editions of each book, removes the books without similar books, and splits the rest into files that are small enough for GitHub. That leaves about 582,000 books.

## The Connections

All book connections are subjective. They are based on what Goodreads users considered similar books. The resulting network is messy, but I think it is a fun way to find new books given two books you liked.

## Formatting Code

I used [Prettier](https://prettier.io) for the HTML, CSS, JavaScript, and Markdown. The names and comments follow [Google's JavaScript style guide](https://google.github.io/styleguide/jsguide.html). The HTML and CSS follow MDN's guidelines for [HTML](https://developer.mozilla.org/en-US/docs/MDN/Writing_guidelines/Code_style_guide/HTML) and [CSS](https://developer.mozilla.org/en-US/docs/MDN/Writing_guidelines/Code_style_guide/CSS), except that the IDs are in `camelCase`.

## Acknowledgments

I made this website in 2025, but chose to delete the entire repository and make it again now using some different libraries and methods. I used `Claude` to help with much of if not almost all of the logic to display the graph as I wished.

Inspired by [Six Degrees of Wikipedia](https://www.sixdegreesofwikipedia.com).

This project uses data from the [UCSD Goodreads Book Graph dataset](https://cseweb.ucsd.edu/~jmcauley/datasets/goodreads.html) and the two citations below come from [here](https://github.com/MengtingWan/goodreads#citations).

- Mengting Wan, Julian McAuley, "Item Recommendation on Monotonic Behavior Chains", in RecSys'18.
- Mengting Wan, Rishabh Misra, Ndapa Nakashole, Julian McAuley, "Fine-Grained Spoiler Detection from Large-Scale Review Corpora", in ACL'19.
