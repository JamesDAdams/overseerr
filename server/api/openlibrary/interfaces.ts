export interface OLCover {
  small: string;
  medium: string;
  large: string;
}

export interface OLIdentifier {
  isbn_10: string;
  isbn_13: string;
  goodreads: string;
  librarything: string;
}

export interface OLAuthor {
  url: string;
  name: string;
}

export interface OLBook {
  url: string;
  key: string;
  title: string;
  authors: OLAuthor[];
  number_of_pages: number;
  identifiers: OLIdentifier;
  cover: OLCover;
  subjects: {
    name: string;
    url: string;
  }[];
  publish_date: string;
  publishers: {
    name: string;
  }[];
  notes: string;
}

export interface OLSearch {
  numFound: number;
  docs: {
    key: string;
    title: string;
    author_name: string[];
    first_publish_year: number;
    cover_i: number;
    isbn: string[];
  }[];
}
