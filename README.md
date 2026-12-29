# Degrees of Books

Find the shortest path between any two books through the books that Goodreads readers found similar.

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

## Acknowledgments

Inspired by [Six Degrees of Wikipedia](https://www.sixdegreesofwikipedia.com).

This project uses data from the [UCSD Goodreads Book Graph dataset](https://cseweb.ucsd.edu/~jmcauley/datasets/goodreads.html) and the two citations below come from [here](https://github.com/MengtingWan/goodreads#citations).

- Mengting Wan, Julian McAuley, "Item Recommendation on Monotonic Behavior Chains", in RecSys'18.
- Mengting Wan, Rishabh Misra, Ndapa Nakashole, Julian McAuley, "Fine-Grained Spoiler Detection from Large-Scale Review Corpora", in ACL'19.
