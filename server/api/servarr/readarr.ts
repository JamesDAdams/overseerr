import logger from '@server/logger';
import ServarrBase from './base';

export interface ReadarrBookOptions {
  title: string;
  qualityProfileId: number;
  tags: number[];
  profileId: number;
  year: number;
  rootFolderPath: string;
  goodreadsId: string;
  monitored?: boolean;
  searchNow?: boolean;
}

export interface ReadarrBook {
  id: number;
  title: string;
  isAvailable: boolean;
  monitored: boolean;
  goodreadsId: string;
  titleSlug: string;
  folderName: string;
  path: string;
  profileId: number;
  qualityProfileId: number;
  added: string;
  hasFile: boolean;
  tags: number[];
}

class ReadarrAPI extends ServarrBase<{ bookId: number }> {
  constructor({ url, apiKey }: { url: string; apiKey: string }) {
    super({ url, apiKey, cacheName: 'readarr', apiName: 'Readarr' });
  }

  public getBooks = async (): Promise<ReadarrBook[]> => {
    try {
      const response = await this.axios.get<ReadarrBook[]>('/book');

      return response.data;
    } catch (e) {
      throw new Error(`[Readarr] Failed to retrieve books: ${e.message}`);
    }
  };

  public getBook = async ({ id }: { id: number }): Promise<ReadarrBook> => {
    try {
      const response = await this.axios.get<ReadarrBook>(`/book/${id}`);

      return response.data;
    } catch (e) {
      throw new Error(`[Readarr] Failed to retrieve book: ${e.message}`);
    }
  };

  public async getBookByGoodreadsId(id: string): Promise<ReadarrBook> {
    try {
      const response = await this.axios.get<ReadarrBook[]>('/book/lookup', {
        params: {
          term: `goodreads:${id}`,
        },
      });

      if (!response.data[0]) {
        throw new Error('Book not found');
      }

      return response.data[0];
    } catch (e) {
      logger.error('Error retrieving book by Goodreads ID', {
        label: 'Readarr API',
        errorMessage: e.message,
        goodreadsId: id,
      });
      throw new Error('Book not found');
    }
  }

  public addBook = async (
    options: ReadarrBookOptions
  ): Promise<ReadarrBook> => {
    try {
      const book = await this.getBookByGoodreadsId(options.goodreadsId);

      if (book.hasFile) {
        logger.info(
          'Title already exists and is available. Skipping add and returning success',
          {
            label: 'Readarr',
            book,
          }
        );
        return book;
      }

      // book exists in Readarr but is neither downloaded nor monitored
      if (book.id && !book.monitored) {
        const response = await this.axios.put<ReadarrBook>(`/book`, {
          ...book,
          title: options.title,
          qualityProfileId: options.qualityProfileId,
          profileId: options.profileId,
          titleSlug: options.goodreadsId.toString(),
          tags: Array.from(new Set([...book.tags, ...options.tags])),
          rootFolderPath: options.rootFolderPath,
          monitored: options.monitored,
          addOptions: {
            searchForBook: options.searchNow,
          },
        });

        if (response.data.monitored) {
          logger.info(
            'Found existing title in Readarr and set it to monitored.',
            {
              label: 'Readarr',
              bookId: response.data.id,
              bookTitle: response.data.title,
            }
          );
          logger.debug('Readarr update details', {
            label: 'Readarr',
            book: response.data,
          });

          if (options.searchNow) {
            this.searchBook(response.data.id);
          }

          return response.data;
        } else {
          logger.error('Failed to update existing book in Readarr.', {
            label: 'Readarr',
            options,
          });
          throw new Error('Failed to update existing book in Readarr');
        }
      }

      if (book.id) {
        logger.info(
          'Book is already monitored in Readarr. Skipping add and returning success',
          { label: 'Readarr' }
        );
        return book;
      }

      const response = await this.axios.post<ReadarrBook>(`/book`, {
        title: options.title,
        qualityProfileId: options.qualityProfileId,
        profileId: options.profileId,
        titleSlug: options.goodreadsId.toString(),
        rootFolderPath: options.rootFolderPath,
        monitored: options.monitored,
        tags: options.tags,
        addOptions: {
          searchForBook: options.searchNow,
        },
      });

      if (response.data.id) {
        logger.info('Readarr accepted request', { label: 'Readarr' });
        logger.debug('Readarr add details', {
          label: 'Readarr',
          book: response.data,
        });
      } else {
        logger.error('Failed to add book to Readarr', {
          label: 'Readarr',
          options,
        });
        throw new Error('Failed to add book to Readarr');
      }
      return response.data;
    } catch (e) {
      logger.error(
        'Failed to add book to Readarr. This might happen if the book already exists, in which case you can safely ignore this error.',
        {
          label: 'Readarr',
          errorMessage: e.message,
          options,
          response: e?.response?.data,
        }
      );
      throw new Error('Failed to add book to Readarr');
    }
  };

  public async searchBook(bookId: number): Promise<void> {
    logger.info('Executing book search command', {
      label: 'Readarr API',
      bookId,
    });

    try {
      await this.runCommand('BookSearch', { bookIds: [bookId] });
    } catch (e) {
      logger.error(
        'Something went wrong while executing Readarr book search.',
        {
          label: 'Readarr API',
          errorMessage: e.message,
          bookId,
        }
      );
    }
  }
}

export default ReadarrAPI;
