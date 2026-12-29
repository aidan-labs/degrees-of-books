import gzip
import json
import os
import unicodedata

# https://pypi.org/project/titlecase/
from titlecase import titlecase

DATASET_FILE = "goodreads_books.json.gz"
OUTPUT_FOLDER = "src/data"
BOOKS_PER_FILE = 50000


def load_editions():
    """
    Loads every edition that has a title.

    Returns:
        A list of editions.
    """
    editions = []

    # https://docs.python.org/3/library/gzip.html#gzip.open
    with gzip.open(DATASET_FILE, "rt", encoding="utf-8") as dataset:
        for line in dataset:
            edition = json.loads(line)
            title = " ".join(edition.get("title", "").split())
            image_address = edition.get("image_url", "")

            # Goodreads uses the same gray image for every book without a cover
            if "nophoto" in image_address:
                image_address = ""

            if title:
                editions.append(
                    {
                        "book_id": edition["book_id"],
                        "title": title,
                        "image_url": image_address,
                        "similar_books": edition.get("similar_books", []),
                    }
                )

    return editions


def count_mentions(editions):
    """
    Counts how often each edition is in the similar books of another one.

    Goodreads mostly lists the main edition of a book, so the edition with the
    most mentions is likely the best one to keep.

    Args:
        editions: The editions from load_editions.

    Returns:
        A dictionary with the number of mentions of each book ID.
    """
    mentions = {}

    for edition in editions:
        for book_id in edition["similar_books"]:
            mentions[book_id] = mentions.get(book_id, 0) + 1

    return mentions


def simplify_title(title):
    """
    Changes a title so that capital letters and punctuation do not matter.

    Args:
        title: The title of an edition.

    Returns:
        The title to compare.
    """
    title = unicodedata.normalize("NFKC", title).casefold().replace("&", " and ")
    simplified_title = ""

    for character in title:
        is_punctuation = unicodedata.category(character).startswith("P")

        if is_punctuation and character != "#":
            simplified_title += " "
        else:
            simplified_title += character

    simplified_title = " ".join(simplified_title.split())

    return simplified_title or title


def remove_series(title):
    """
    Removes the brackets at the end of a title.

    They mostly have the series, such as (Dune Chronicles), or the edition,
    such as [Kindle Edition].

    Args:
        title: The title of an edition.

    Returns:
        The title without the brackets.
    """
    brackets_start = max(title.rfind("("), title.rfind("["))

    if title.endswith((")", "]")) and brackets_start > 0:
        return title[:brackets_start].strip()

    return title


def get_title_key(edition):
    """
    Gets what editions with the same title have in common.

    Args:
        edition: An edition of a book.

    Returns:
        The simplified title.
    """
    return simplify_title(edition["title"])


def get_series_key(book):
    """
    Gets what books that are only different in their series have in common.

    Args:
        book: A book.

    Returns:
        The simplified title without the series, and the similar books.
    """
    return simplify_title(remove_series(book["title"])), frozenset(book["similar_books"])


def merge_books_with_same_key(books, get_key, mentions):
    """
    Merges the books that have the same key.

    Args:
        books: A list of books.
        get_key: The function that gets the key of a book.
        mentions: The dictionary from count_mentions.

    Returns:
        A list of merged books.
    """
    groups = {}
    merged_books = []

    for book in books:
        groups.setdefault(get_key(book), []).append(book)

    for group in groups.values():
        merged_books.append(merge_editions(group, mentions))

    return merged_books


def merge_editions(editions, mentions):
    """
    Merges editions of the same book into one.

    Args:
        editions: A list of editions of the same book.
        mentions: The dictionary from count_mentions.

    Returns:
        One book with the best ID, title, and image, and all similar books.
    """

    # The most mentions first
    # Then the shortest title
    def get_sort_order(edition):
        return (-mentions.get(edition["book_id"], 0), len(edition["title"]))

    editions = sorted(editions, key=get_sort_order)
    main_edition = editions[0]
    title = main_edition["title"]
    image_address = ""
    similar_books = {}
    merged_book_ids = []

    for edition in editions:
        has_same_title = simplify_title(edition["title"]) == simplify_title(title)

        if has_same_title and titlecase(edition["title"]) == edition["title"]:
            title = edition["title"]
            break

    for edition in editions:
        image_address = image_address or edition["image_url"]
        merged_book_ids.extend(edition.get("merged_book_ids", [edition["book_id"]]))

        # Removes duplicates and keeps the order
        for book_id in edition["similar_books"]:
            similar_books[book_id] = True

    return {
        "book_id": main_edition["book_id"],
        "title": title,
        "image_url": image_address,
        "similar_books": list(similar_books),
        "merged_book_ids": merged_book_ids,
    }


def replace_merged_book_ids(books):
    """
    Makes the similar books point to the books that were kept.

    Args:
        books: The merged books.
    """
    kept_book_ids = {}

    for book in books:
        for book_id in book.pop("merged_book_ids"):
            kept_book_ids[book_id] = book["book_id"]

    for book in books:
        similar_books = {}

        for book_id in book["similar_books"]:
            kept_book_id = kept_book_ids.get(book_id)

            # Some similar books are not in the dataset
            if kept_book_id and kept_book_id != book["book_id"]:
                similar_books[kept_book_id] = True

        book["similar_books"] = list(similar_books)


def write_files(books):
    """
    Splits the books into files that are small enough for GitHub.

    Args:
        books: The books to write.
    """
    os.makedirs(OUTPUT_FOLDER, exist_ok=True)

    for first_book in range(0, len(books), BOOKS_PER_FILE):
        file_number = first_book // BOOKS_PER_FILE + 1
        file_path = os.path.join(OUTPUT_FOLDER, f"goodreads-books-{file_number}.json")
        file_books = books[first_book : first_book + BOOKS_PER_FILE]

        with open(file_path, "w", encoding="utf-8") as file:
            json.dump({"books": file_books}, file, ensure_ascii=False, separators=(",", ":"))

        print(f"Wrote {len(file_books)} books to {file_path}")


def main():
    """
    Merges the editions and writes the files.
    """
    editions = load_editions()
    mentions = count_mentions(editions)
    books = merge_books_with_same_key(editions, get_title_key, mentions)
    connected_books = []

    for book in books:
        # A book without similar books cannot be connected to anything
        if book["similar_books"]:
            connected_books.append(book)

    books = merge_books_with_same_key(connected_books, get_series_key, mentions)
    replace_merged_book_ids(books)
    write_files(books)
    print(f"Merged {len(editions)} editions into {len(books)} books")


if __name__ == "__main__":
    main()
