import Header from '@app/components/Common/Header';
import ListView from '@app/components/Common/ListView';
import PageTitle from '@app/components/Common/PageTitle';
import useDiscover from '@app/hooks/useDiscover';
import Error from '@app/pages/_error';
import type {
  MovieResult,
  PersonResult,
  TvResult,
} from '@server/models/Search';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { defineMessages, useIntl } from 'react-intl';

const messages = defineMessages({
  search: 'Search',
  searchresults: 'Search Results',
  filterAll: 'All',
  filterMovies: 'Movies',
  filterTvShows: 'TV Shows',
  filterBooks: 'Books',
});

const Search = () => {
  const intl = useIntl();
  const router = useRouter();

  const [filter, setFilter] = useState('all');

  const {
    isLoadingInitialData,
    isEmpty,
    isLoadingMore,
    isReachingEnd,
    titles,
    fetchMore,
    error,
  } = useDiscover<MovieResult | TvResult | PersonResult>(
    `/api/v1/search`,
    {
      query: router.query.query,
    },
    { hideAvailable: false }
  );

  if (error) {
    return <Error statusCode={500} />;
  }

  const filteredTitles = titles?.filter((title) => {
    if (filter === 'all') {
      return true;
    }
    return title.mediaType === filter;
  });

  return (
    <>
      <PageTitle title={intl.formatMessage(messages.search)} />
      <div className="mt-1 mb-5">
        <Header>{intl.formatMessage(messages.searchresults)}</Header>
      </div>
      <div className="mb-4 flex justify-center space-x-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-full ${
            filter === 'all' ? 'bg-indigo-600' : 'bg-gray-700'
          }`}
        >
          {intl.formatMessage(messages.filterAll)}
        </button>
        <button
          onClick={() => setFilter('movie')}
          className={`px-4 py-2 rounded-full ${
            filter === 'movie' ? 'bg-indigo-600' : 'bg-gray-700'
          }`}
        >
          {intl.formatMessage(messages.filterMovies)}
        </button>
        <button
          onClick={() => setFilter('tv')}
          className={`px-4 py-2 rounded-full ${
            filter === 'tv' ? 'bg-indigo-600' : 'bg-gray-700'
          }`}
        >
          {intl.formatMessage(messages.filterTvShows)}
        </button>
        <button
          onClick={() => setFilter('book')}
          className={`px-4 py-2 rounded-full ${
            filter === 'book' ? 'bg-indigo-600' : 'bg-gray-700'
          }`}
        >
          {intl.formatMessage(messages.filterBooks)}
        </button>
      </div>
      <ListView
        items={filteredTitles}
        isEmpty={isEmpty}
        isLoading={
          isLoadingInitialData || (isLoadingMore && (titles?.length ?? 0) > 0)
        }
        isReachingEnd={isReachingEnd}
        onScrollBottom={fetchMore}
      />
    </>
  );
};

export default Search;
