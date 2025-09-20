import axios from 'axios';
import logger from '@server/logger';

const API_URL = 'https://openlibrary.org';

class OpenLibrary {
  public async search(query: string) {
    logger.debug(`Searching Open Library for ${query}`);
    try {
      const response = await axios.get(`${API_URL}/search.json`, {
        params: {
          q: query,
        },
      });
      return response.data;
    } catch (e) {
      logger.error('Error searching Open Library', {
        label: 'Open Library API',
        errorMessage: e.message,
      });
      throw e;
    }
  }

  public async getBook(id: string) {
    logger.debug(`Getting book from Open Library with ID ${id}`);
    try {
      const response = await axios.get(`${API_URL}/works/${id}.json`);
      return response.data;
    } catch (e) {
      logger.error('Error getting book from Open Library', {
        label: 'Open Library API',
        errorMessage: e.message,
      });
      throw e;
    }
  }
}

export default OpenLibrary;
