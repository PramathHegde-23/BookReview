import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import axios from 'axios';

const BookContext = createContext();

export const DEFAULT_FILTERS = {
  genre: '',
  rating: 0,
  sortBy: 'createdAt',
  sortOrder: 'desc',
  search: ''
};

export const BookProvider = ({ children }) => {
  const [books, setBooks] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 0, total: 0 });
  const [featuredBooks, setFeaturedBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // Only the newest request may update the screen
  const latest = useRef(0);

  const load = useCallback(async (request, apply) => {
    const id = ++latest.current;
    setLoading(true);
    setError(null);
    try {
      const res = await request();
      if (id === latest.current) apply(res.data);
    } catch (err) {
      if (id === latest.current) setError(err.response?.data?.message || 'Could not load books');
    } finally {
      if (id === latest.current) setLoading(false);
    }
  }, []);

  const getBooks = useCallback((page = 1, filters = DEFAULT_FILTERS) => {
    const params = { page, limit: 12, sortBy: filters.sortBy, sortOrder: filters.sortOrder };
    if (filters.genre) params.genre = filters.genre;
    if (filters.rating > 0) params.minRating = filters.rating;
    if (filters.search) params.search = filters.search;

    return load(() => axios.get('/api/books', { params }), (data) => {
      setBooks(data.books);
      setPagination(data.pagination);
    });
  }, [load]);

  const getFeaturedBooks = useCallback(
    () => load(() => axios.get('/api/books?featured=true&limit=6'), (data) => setFeaturedBooks(data.books)),
    [load]
  );

  const addBook = (bookData) => axios.post('/api/books', bookData);
  const updateBook = (id, bookData) => axios.put(`/api/books/${id}`, bookData);
  const deleteBook = (id) => axios.delete(`/api/books/${id}`);

  return (
    <BookContext.Provider
      value={{
        books,
        pagination,
        featuredBooks,
        loading,
        error,
        getBooks,
        getFeaturedBooks,
        addBook,
        updateBook,
        deleteBook
      }}
    >
      {children}
    </BookContext.Provider>
  );
};

export const useBooks = () => {
  const context = useContext(BookContext);
  if (!context) {
    throw new Error('useBooks must be used within a BookProvider');
  }
  return context;
};

// scope "all": every allowed genre. scope "list": only genres that have books.
export const useGenres = (scope = 'list') => {
  const [genres, setGenres] = useState([]);
  useEffect(() => {
    axios
      .get(`/api/books/genres/${scope}`)
      .then((res) => setGenres(res.data.genres))
      .catch(() => setGenres([]));
  }, [scope]);
  return genres;
};
