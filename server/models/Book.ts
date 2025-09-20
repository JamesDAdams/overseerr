import type { OLBook } from '@server/api/openlibrary/interfaces';
import type Media from '@server/entity/Media';
import type { ExternalIds } from './common';

export interface BookDetails {
  id: string;
  title: string;
  subtitle?: string;
  authors?: string[];
  publisher?: string[];
  publishedDate?: string;
  description?: string;
  isbn10?: string;
  isbn13?: string;
  pageCount?: number;
  categories?: string[];
  averageRating?: number;
  ratingsCount?: number;
  image?: string;
  mediaInfo?: Media;
  externalIds: ExternalIds;
}

export const mapBookDetails = (
  book: OLBook,
  media?: Media
): BookDetails => ({
  id: book.key.replace('/books/', ''),
  title: book.title,
  authors: book.authors?.map((author) => author.name),
  publisher: book.publishers?.map((publisher) => publisher.name),
  publishedDate: book.publish_date,
  description: book.notes,
  pageCount: book.number_of_pages,
  categories: book.subjects?.map((subject) => subject.name),
  image: book.cover?.medium,
  mediaInfo: media,
  externalIds: {
    isbn: book.identifiers.isbn_13 ?? book.identifiers.isbn_10,
  },
  isbn10: book.identifiers.isbn_10,
  isbn13: book.identifiers.isbn_13,
});
