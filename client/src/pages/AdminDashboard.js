import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaBook, FaStar, FaUser, FaPlus, FaEdit, FaTrash, FaSearch } from 'react-icons/fa';
import Container from '../components/layout/Container';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';
import Spinner from '../components/ui/Spinner';
import Pagination from '../components/ui/Pagination';
import ModerationPanel from '../components/admin/ModerationPanel';
import UsersPanel from '../components/admin/UsersPanel';
import { useBooks, useGenres, DEFAULT_FILTERS } from '../context/BookContext';
import { DEFAULT_COVER, useFallbackCover } from '../utils/covers';

const BooksPanel = () => {
  const { books, pagination, loading, error, getBooks, deleteBook } = useBooks();
  const genres = useGenres();
  const [searchTerm, setSearchTerm] = useState('');
  const [query, setQuery] = useState({ page: 1, filters: DEFAULT_FILTERS });
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    getBooks(query.page, query.filters);
  }, [query, getBooks]);

  const setFilters = (changes) =>
    setQuery(({ filters }) => ({ page: 1, filters: { ...filters, ...changes } }));

  const handleDelete = async (id) => {
    try {
      await deleteBook(id);
      setMessage({ type: 'success', text: 'Book removed' });
      setDeleteConfirm(null);
      getBooks(query.page, query.filters);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to remove book' });
    }
  };

  return (
    <div>
      {error && <Alert type="error" message={error} />}
      {message && <Alert key={message.text} type={message.type} message={message.text} onClose={() => setMessage(null)} />}

      <div className="section-header">
        <h2>Manage Books</h2>
        <Button to="/admin/books/add"><FaPlus /> Add New Book</Button>
      </div>

      <div className="admin-filters">
        <form onSubmit={(e) => { e.preventDefault(); setFilters({ search: searchTerm.trim() }); }} className="search-form">
          <div className="search-input-wrapper">
            <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search books..." className="search-input" />
            <button type="submit" className="btn btn-primary" aria-label="Search"><FaSearch /></button>
          </div>
        </form>
        <select className="form-control" aria-label="Genre" value={query.filters.genre} onChange={(e) => setFilters({ genre: e.target.value })}>
          <option value="">All genres</option>
          {genres.map((genre) => <option key={genre} value={genre}>{genre}</option>)}
        </select>
        <button className="btn btn-outline" onClick={() => { setSearchTerm(''); setQuery({ page: 1, filters: DEFAULT_FILTERS }); }}>
          Reset
        </button>
      </div>

      {loading ? (
        <Spinner />
      ) : books.length === 0 ? (
        <div className="empty-state"><p>No books found.</p></div>
      ) : (
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr><th>Title</th><th>Author</th><th>Genre</th><th>Published</th><th>Rating</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {books.map((book) => (
                <tr key={book._id}>
                  <td>
                    <div className="admin-book">
                      <img src={book.coverImage || DEFAULT_COVER} alt="" onError={useFallbackCover} className="book-cover-thumbnail" />
                      <span>{book.title}</span>
                    </div>
                  </td>
                  <td>{book.author}</td>
                  <td>{book.genre}</td>
                  <td>{new Date(book.publishedDate).getUTCFullYear()}</td>
                  <td>{book.averageRating.toFixed(1)}</td>
                  <td>
                    <div className="action-buttons">
                      <Link to={`/books/${book._id}`}>View</Link>
                      <Link to={`/admin/books/edit/${book._id}`} aria-label={`Edit ${book.title}`}><FaEdit /></Link>
                      {deleteConfirm === book._id ? (
                        <>
                          <button onClick={() => handleDelete(book._id)} className="btn btn-danger">Remove</button>
                          <button onClick={() => setDeleteConfirm(null)} className="btn btn-outline">Cancel</button>
                        </>
                      ) : (
                        <button onClick={() => setDeleteConfirm(book._id)} className="btn-link" aria-label={`Remove ${book.title}`}>
                          <FaTrash />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pagination.totalPages > 1 && (
        <Pagination currentPage={pagination.page} totalPages={pagination.totalPages} onPageChange={(page) => setQuery({ ...query, page })} />
      )}
    </div>
  );
};

const TABS = [
  ['books', 'Books', FaBook, BooksPanel],
  ['reviews', 'Reviews', FaStar, ModerationPanel],
  ['users', 'Users', FaUser, UsersPanel]
];

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('books');
  const Panel = TABS.find(([key]) => key === activeTab)[3];

  return (
    <Container>
      <div className="admin-dashboard">
        <h1 className="page-title">Admin Dashboard</h1>
        <div className="dashboard-tabs">
          {TABS.map(([key, label, Icon]) => (
            <button key={key} className={`tab-button ${activeTab === key ? 'active' : ''}`} onClick={() => setActiveTab(key)}>
              <Icon /> {label}
            </button>
          ))}
        </div>
        <div className="dashboard-content">
          <Panel />
        </div>
      </div>
    </Container>
  );
};

export default AdminDashboard;
