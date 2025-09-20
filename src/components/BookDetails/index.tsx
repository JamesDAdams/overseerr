import CachedImage from '@app/components/Common/CachedImage';
import LoadingSpinner from '@app/components/Common/LoadingSpinner';
import PageTitle from '@app/components/Common/PageTitle';
import Error from '@app/pages/_error';
import type { BookDetails as BookDetailsType } from '@server/models/Book';
import { useRouter } from 'next/router';
import { useIntl } from 'react-intl';
import useSWR from 'swr';

interface BookDetailsProps {
  book?: BookDetailsType;
}

const BookDetails = ({ book }: BookDetailsProps) => {
  const intl = useIntl();
  const router = useRouter();

  const {
    data,
    error,
  } = useSWR<BookDetailsType>(`/api/v1/book/${router.query.bookId}`, {
    fallbackData: book,
  });

  if (!data && !error) {
    return <LoadingSpinner />;
  }

  if (!data) {
    return <Error statusCode={404} />;
  }

  return (
    <div
      className="media-page"
      style={{
        height: 493,
      }}
    >
      <PageTitle title={data.title} />
      <div className="media-header">
        <div className="media-poster">
          <CachedImage
            src={
              data.coverPath
                ? data.coverPath
                : '/images/overseerr_poster_not_found.png'
            }
            alt=""
            layout="responsive"
            width={600}
            height={900}
            priority
          />
        </div>
        <div className="media-title">
          <h1 data-testid="media-title">
            {data.title}{' '}
            {data.firstPublishDate && (
              <span className="media-year">
                ({data.firstPublishDate})
              </span>
            )}
          </h1>
          <span className="media-attributes">
            {data.authors.join(', ')}
          </span>
        </div>
      </div>
      <div className="media-overview">
        <div className="media-overview-left">
          <h2>{intl.formatMessage({ id: 'overview', defaultMessage: 'Overview' })}</h2>
          <p>
            {data.description
              ? data.description
              : intl.formatMessage({ id: 'overview.unavailable', defaultMessage: 'Overview unavailable.' })}
          </p>
        </div>
        <div className="media-overview-right">
          <div className="media-facts">
            {data.firstPublishDate && (
              <div className="media-fact">
                <span>{intl.formatMessage({ id: 'book.publishdate', defaultMessage: 'Publication Date' })}</span>
                <span className="media-fact-value">{data.firstPublishDate}</span>
              </div>
            )}
            {data.subjects.length > 0 && (
              <div className="media-fact">
                <span>{intl.formatMessage({ id: 'book.subjects', defaultMessage: 'Subjects' })}</span>
                <span className="media-fact-value">
                  {data.subjects.join(', ')}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookDetails;
