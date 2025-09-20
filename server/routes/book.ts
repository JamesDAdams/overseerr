import OpenLibrary from '@server/api/openlibrary';
import { MediaType } from '@server/constants/media';
import Media from '@server/entity/Media';
import logger from '@server/logger';
import { mapBookDetails } from '@server/models/Book';
import { Router } from 'express';

const bookRoutes = Router();

bookRoutes.get('/:id', async (req, res, next) => {
  const ol = new OpenLibrary();

  try {
    const olBook = await ol.getBook({
      bookId: req.params.id,
    });

    const media = await Media.getMedia(olBook.key.replace('/books/', ''), MediaType.BOOK);

    return res.status(200).json(mapBookDetails(olBook, media));
  } catch (e) {
    logger.debug('Something went wrong retrieving book', {
      label: 'API',
      errorMessage: e.message,
      bookId: req.params.id,
    });
    return next({
      status: 500,
      message: 'Unable to retrieve book.',
    });
  }
});

export default bookRoutes;
