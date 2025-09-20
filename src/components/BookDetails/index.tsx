import CachedImage from '@app/components/Common/CachedImage';
import LoadingSpinner from '@app/components/Common/LoadingSpinner';
import PageTitle from '@app/components/Common/PageTitle';
import RequestButton from '@app/components/RequestButton';
import StatusBadge from '@app/components/StatusBadge';
import useSettings from '@app/hooks/useSettings';
import { Permission, useUser } from '@app/hooks/useUser';
import globalMessages from '@app/i18n/globalMessages';
import Error from '@app/pages/_error';
import { refreshIntervalHelper } from '@app/utils/refreshIntervalHelper';
import type { BookDetails as BookDetailsType } from '@server/models/Book';
import { useRouter } from 'next/router';
import { defineMessages, useIntl } from 'react-intl';
import useSWR from 'swr';

const messages = defineMessages({
  overview: 'Overview',
  publisher: 'Publisher',
  publicationdate: 'Publication Date',
  overviewunavailable: 'Overview unavailable.',
});

interface BookDetailsProps {
  book?: BookDetailsType;
}

const BookDetails = ({ book }: BookDetailsProps) => {
  const settings = useSettings();
  const { hasPermission } = useUser();
  const router = useRouter();
  const intl = useIntl();

  const {
    data,
    error,
    mutate: revalidate,
  } = useSWR<BookDetailsType>(`/api/v1/book/${router.query.bookId}`, {
    fallbackData: book,
    refreshInterval: refreshIntervalHelper(
      {
        downloadStatus: book?.mediaInfo?.downloadStatus,
      },
      15000
    ),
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
      {data.image && (
        <div className="media-page-bg-image">
          <CachedImage
            alt=""
            src={data.image}
            layout="fill"
            objectFit="cover"
            priority
          />
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                'linear-gradient(180deg, rgba(17, 24, 39, 0.47) 0%, rgba(17, 24, 39, 1) 100%)',
            }}
          />
        </div>
      )}
      <PageTitle title={data.title} />
      <div className="media-header">
        <div className="media-poster">
          <CachedImage
            src={
              data.image
                ? data.image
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
          <div className="media-status">
            <StatusBadge
              status={data.mediaInfo?.status}
              downloadItem={data.mediaInfo?.downloadStatus}
              title={data.title}
              inProgress={(data.mediaInfo?.downloadStatus ?? []).length > 0}
              tmdbId={data.mediaInfo?.tmdbId}
              mediaType="book"
            />
          </div>
          <h1 data-testid="media-title">
            {data.title}{' '}
            {data.publishedDate && (
              <span className="media-year">
                ({data.publishedDate.slice(0, 4)})
              </span>
            )}
          </h1>
          <span className="media-attributes">
            {data.authors?.join(', ')}
          </span>
        </div>
        <div className="media-actions">
          <RequestButton
            mediaType="book"
            media={data.mediaInfo}
            tmdbId={data.id as number}
            onUpdate={() => revalidate()}
          />
        </div>
      </div>
      <div className="media-overview">
        <div className="media-overview-left">
          <h2>{intl.formatMessage(messages.overview)}</h2>
          <p>
            {data.description
              ? data.description
              : intl.formatMessage(messages.overviewunavailable)}
          </p>
        </div>
        <div className="media-overview-right">
          <div className="media-facts">
            <div className="media-fact">
              <span>{intl.formatMessage(messages.publisher)}</span>
              <span className="media-fact-value">{data.publisher?.join(', ')}</span>
            </div>
            <div className="media-fact">
              <span>{intl.formatMessage(messages.publicationdate)}</span>
              <span className="media-fact-value">{data.publishedDate}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookDetails;
