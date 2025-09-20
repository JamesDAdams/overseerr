import ExternalAPI from '@server/api/externalapi';
import cacheManager from '@server/lib/cache';
import type { OLBook, OLSearch } from './interfaces';

interface SearchOptions {
  query: string;
  page?: number;
}

class OpenLibrary extends ExternalAPI {
  constructor() {
    super(
      'https://openlibrary.org',
      {},
      {
        nodeCache: cacheManager.getCache('openlibrary').data,
      }
    );
  }

  public search = async ({
    query,
    page = 1,
  }: SearchOptions): Promise<OLSearch> => {
    try {
      const data = await this.get<OLSearch>('/search.json', {
        params: { q: query, page },
      });

      return data;
    } catch (e) {
      return {
        numFound: 0,
        docs: [],
      };
    }
  };

  public getBook = async ({ bookId }: { bookId: string }): Promise<OLBook> => {
    try {
      const data = await this.get<OLBook>(`/books/${bookId}.json`);

      return data;
    } catch (e) {
      throw new Error(`[OpenLibrary] Failed to fetch book details: ${e.message}`);
    }
  };
}

export default OpenLibrary;
