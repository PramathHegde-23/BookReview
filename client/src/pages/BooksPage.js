import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FaFilter, FaTimes, FaSortAmountDown, FaSortAmountUp } from 'react-icons/fa';
import Container from '../components/layout/Container';
import BookCard from '../components/books/BookCard';
import Pagination from '../components/ui/Pagination';
import Spinner from '../components/ui/Spinner';
import Alert from '../components/ui/Alert';
import { useBooks, useGenres, DEFAULT_FILTERS } from '../context/BookContext';

const BooksPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { books, loading, error, pagination, getBooks } = useBooks();
  const genres = useGenres();

  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [searchInput, setSearchInput] = useState('');

  const params = new URLSearchParams(location.search);
  const filters = {
    genre: params.get('genre') || DEFAULT_FILTERS.genre,
    rating: Number(params.get('rating')) || DEFAULT_FILTERS.rating,
    search: params.get('search') || DEFAULT_FILTERS.search,
    sortBy: params.get('sortBy') || DEFAULT_FILTERS.sortBy,
    sortOrder: params.get('sortOrder') || DEFAULT_FILTERS.sortOrder
  };

  useEffect(() => {
    setSearchInput(filters.search);
    getBooks(Number(params.get('page')) || 1, filters);
    // eslint-disable-next-line
  }, [location.search]);

  // Update URL when filters change
  const updateURL = (newFilters, page = 1) => {
    const queryParams = new URLSearchParams();

    if (newFilters.genre) queryParams.append('genre', newFilters.genre);
    if (newFilters.rating > 0) queryParams.append('rating', newFilters.rating);
    if (newFilters.search) queryParams.append('search', newFilters.search);
    if (newFilters.sortBy !== 'createdAt') queryParams.append('sortBy', newFilters.sortBy);
    if (newFilters.sortOrder !== 'desc') queryParams.append('sortOrder', newFilters.sortOrder);
    if (page > 1) queryParams.append('page', page);

    navigate({
      pathname: '/books',
      search: queryParams.toString() ? `?${queryParams.toString()}` : ''
    });
  };

  // Handle page change
  const handlePageChange = (page) => {
    updateURL(filters, page);
  };

  // Handle filter change
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    updateURL({ ...filters, [name]: value });
  };

  // Handle rating filter change
  const handleRatingChange = (rating) => {
    const newFilters = { ...filters, rating: parseInt(rating, 10) };
    updateURL(newFilters);
  };

  // Handle search
  const handleSearch = (e) => {
    e.preventDefault();
    const newFilters = { ...filters, search: searchInput.trim() };
    updateURL(newFilters);
  };

  // Handle sort change
  const handleSortChange = (sortBy) => {
    let sortOrder = filters.sortOrder;

    // If clicking the same sort field, toggle the order
    if (sortBy === filters.sortBy) {
      sortOrder = sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      // Default to descending for new sort field
      sortOrder = 'desc';
    }

    const newFilters = { ...filters, sortBy, sortOrder };
    updateURL(newFilters);
  };

  // Reset all filters
  const handleResetFilters = () => {
    setSearchInput('');
    navigate('/books');
  };

  // Toggle filter sidebar on mobile
  const toggleFilter = () => {
    setIsFilterOpen(!isFilterOpen);
  };

  return (
    <div className="books-page">
      <Container>
        <div className="books-header">
          <h1>Browse Books</h1>
          <button className="filter-toggle" onClick={toggleFilter}>
            <FaFilter /> Filters
          </button>
        </div>

        <div className="books-container">
          {/* Filter Sidebar */}
          <aside className={`filter-sidebar ${isFilterOpen ? 'open' : ''}`}>
            <div className="filter-header">
              <h3>Filters</h3>
              <button className="close-filter" onClick={toggleFilter}>
                <FaTimes />
              </button>
            </div>

            <div className="filter-body">
              {/* Search Form */}
              <form onSubmit={handleSearch} className="filter-search">
                <input
                  type="text"
                  placeholder="Search books..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="filter-input"
                />
                <button type="submit" className="btn btn-primary btn-sm">
                  Search
                </button>
              </form>

              {/* Genre Filter */}
              <div className="filter-group">
                <h4>Genre</h4>
                <select
                  name="genre"
                  value={filters.genre}
                  onChange={handleFilterChange}
                  className="filter-select"
                >
                  <option value="">All Genres</option>
                  {genres.map((genre) => (
                    <option key={genre} value={genre}>
                      {genre}
                    </option>
                  ))}
                </select>
              </div>

              {/* Rating Filter */}
              <div className="filter-group">
                <h4>Minimum Rating</h4>
                <div className="rating-filter">
                  {[0, 1, 2, 3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      className={`rating-btn ${filters.rating === rating ? 'active' : ''}`}
                      onClick={() => handleRatingChange(rating)}
                    >
                      {rating === 0 ? 'Any' : `${rating}+`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sort Options */}
              <div className="filter-group">
                <h4>Sort By</h4>
                <div className="sort-options">
                  <button
                    className={`sort-btn ${filters.sortBy === 'title' ? 'active' : ''}`}
                    onClick={() => handleSortChange('title')}
                  >
                    Title
                    {filters.sortBy === 'title' && (
                      filters.sortOrder === 'asc' ? <FaSortAmountUp /> : <FaSortAmountDown />
                    )}
                  </button>
                  <button
                    className={`sort-btn ${filters.sortBy === 'averageRating' ? 'active' : ''}`}
                    onClick={() => handleSortChange('averageRating')}
                  >
                    Rating
                    {filters.sortBy === 'averageRating' && (
                      filters.sortOrder === 'asc' ? <FaSortAmountUp /> : <FaSortAmountDown />
                    )}
                  </button>
                  <button
                    className={`sort-btn ${filters.sortBy === 'publishedDate' ? 'active' : ''}`}
                    onClick={() => handleSortChange('publishedDate')}
                  >
                    Date
                    {filters.sortBy === 'publishedDate' && (
                      filters.sortOrder === 'asc' ? <FaSortAmountUp /> : <FaSortAmountDown />
                    )}
                  </button>
                </div>
              </div>

              {/* Reset Filters */}
              <button
                className="btn btn-outline btn-block mt-4"
                onClick={handleResetFilters}
              >
                Reset Filters
              </button>
            </div>
          </aside>

          {/* Books Grid */}
          <div className="books-content">
            {/* Active Filters */}
            {(filters.genre || filters.rating > 0 || filters.search || filters.sortBy !== 'createdAt') && (
              <div className="active-filters">
                <h3>Active Filters:</h3>
                <div className="filter-tags">
                  {filters.genre && (
                    <span className="filter-tag">
                      Genre: {filters.genre}
                      <button
                        onClick={() => {
                          const newFilters = { ...filters, genre: '' };
                          updateURL(newFilters);
                        }}
                      >
                        <FaTimes />
                      </button>
                    </span>
                  )}
                  {filters.rating > 0 && (
                    <span className="filter-tag">
                      Rating: {filters.rating}+
                      <button
                        onClick={() => {
                          const newFilters = { ...filters, rating: 0 };
                          updateURL(newFilters);
                        }}
                      >
                        <FaTimes />
                      </button>
                    </span>
                  )}
                  {filters.search && (
                    <span className="filter-tag">
                      Search: {filters.search}
                      <button
                        onClick={() => {
                          const newFilters = { ...filters, search: '' };
                          setSearchInput('');
                          updateURL(newFilters);
                        }}
                      >
                        <FaTimes />
                      </button>
                    </span>
                  )}
                  {filters.sortBy !== 'createdAt' && (
                    <span className="filter-tag">
                      Sort: {filters.sortBy} ({filters.sortOrder === 'asc' ? 'Ascending' : 'Descending'})
                      <button
                        onClick={() => {
                          const newFilters = { ...filters, sortBy: 'createdAt', sortOrder: 'desc' };
                          updateURL(newFilters);
                        }}
                      >
                        <FaTimes />
                      </button>
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Books List */}
            {loading ? (
              <div className="text-center py-5">
                <Spinner size="large" />
              </div>
            ) : error ? (
              <Alert type="error" message={error} />
            ) : books.length === 0 ? (
              <div className="no-books">
                <h3>No books found</h3>
                <p>Try adjusting your filters or search criteria.</p>
              </div>
            ) : (
              <>
                <div className="books-count">
                  Showing {books.length} of {pagination.total} books
                </div>
                <div className="book-grid">
                  {books.map((book) => (
                    <BookCard key={book._id} book={book} />
                  ))}
                </div>
                {pagination.totalPages > 1 && (
                  <Pagination
                    currentPage={pagination.page}
                    totalPages={pagination.totalPages}
                    onPageChange={handlePageChange}
                    className="mt-4"
                  />
                )}
              </>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
};

export default BooksPage;