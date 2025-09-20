import type { Media } from '@server/entity/Media';

// Based on the Open Library Works API response
export interface OlBookDetails {
  title: string;
  authors: { author: { key: string } }[];
  covers: number[];
  key: string;
  subjects: string[];
  description: string | { value: string };
  first_publish_date: string;
}

export interface BookDetails {
  id: string;
  title: string;
  authors: string[];
  coverPath?: string;
  description?: string;
  firstPublishDate?: string;
  subjects: string[];
  mediaInfo?: Media;
}

export const mapBookDetails = (
  book: OlBookDetails,
  media?: Media
): BookDetails => {
  let description: string | undefined;
  if (typeof book.description === 'string') {
    description = book.description;
  } else if (typeof book.description?.value === 'string') {
    description = book.description.value;
  }

  return {
    id: book.key.replace('/works/', ''),
    title: book.title,
    authors: book.authors.map((a) => a.author.key),
    coverPath: book.covers ? `https://covers.openlibrary.org/b/id/${book.covers[0]}-L.jpg` : undefined,
    description,
    firstPublishDate: book.first_publish_date,
    subjects: book.subjects,
    mediaInfo: media,
  };
};
