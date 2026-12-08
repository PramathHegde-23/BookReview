import React, { useCallback, useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { FaCalendarAlt, FaLanguage, FaBookOpen, FaTag, FaBuilding, FaBarcode, FaDollarSign, FaEdit, FaTrash } from 'react-icons/fa';
import Container from '../components/layout/Container';
import Rating from '../components/ui/Rating';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';
import Alert from '../components/ui/Alert';
import ReviewForm from '../components/reviews/ReviewForm';
import ReviewList from '../components/reviews/ReviewList';
import { useBooks } from '../context/BookContext';
import { useAuth } from '../context/AuthContext';
import { DEFAULT_COVER, useFallbackCover } from '../utils/covers';

const BookDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { deleteBook } = useBooks();
  const { isAuthenticated, user } = useAuth();
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const load = useCallback(async () => {
    try {
      const res = await axios.get(`/api/books/${id}`);
      setDetail(res.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load this book');
    }
  }, [id]);

  useEffect(() => {
    setDetail(null);
    setShowReviewForm(false);
    load();
  }, [load, user?._id]);

  const setStatus = async (status) => {
    setActionError('');
    try {
      if (status) await axios.put(`/api/reading-list/${id}`, { status });
      else await axios.delete(`/api/reading-list/${id}`);
      setDetail((current) => ({ ...current, readingStatus: status || null }));
    } catch (err) {
      setActionError(err.response?.data?.message || 'Could not update your reading list');
    }
  };

  const handleRemove = async () => {
    if (!window.confirm('Remove this book from the catalog?')) return;
    try {
      await deleteBook(id);
      navigate('/books');
    } catch (err) {
      setActionError(err.response?.data?.message || 'Could not remove the book');
    }
  };

  if (error) {
    return (
      <Container>
        <Alert type="error" message={error} autoClose={false} />
        <Link to="/books" className="btn btn-primary mt-3">Browse Books</Link>
      </Container>
    );
  }

  if (!detail) {
    return (
      <Container>
        <div className="text-center"><Spinner size="large" /></div>
      </Container>
    );
  }

  const { book, userReview, readingStatus } = detail;
  const meta = [
    [FaCalendarAlt, 'Published', new Date(book.publishedDate).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })],
    [FaLanguage, 'Language', book.language],
    [FaBookOpen, 'Pages', book.pages],
    [FaTag, 'Genre', book.genre],
    [FaBuilding, 'Publisher', book.publisher],
    [FaBarcode, 'ISBN', book.isbn],
    [FaDollarSign, 'Price', book.price ? `${book.price} ${book.currency}` : null]
  ].filter(([, , value]) => value);

  return (
    <div className="book-detail-page">
      <Container>
        <div className="book-detail">
          <div className="book-detail-cover">
            <img src={book.coverImage || DEFAULT_COVER} alt={`${book.title} cover`} onError={useFallbackCover} />
          </div>

          <div className="book-detail-info">
            <h1>{book.title}</h1>
            <p className="book-detail-author">by {book.author}</p>

            <div className="book-detail-rating">
              <Rating value={book.averageRating} size="1.5em" />
              <span className="rating-text">
                {book.averageRating.toFixed(1)} ({book.totalReviews} reviews)
              </span>
            </div>

            <div className="book-detail-meta">
              {meta.map(([Icon, label, value]) => (
                <div className="meta-item" key={label}>
                  <Icon className="meta-icon" />
                  <span>{label}: {value}</span>
                </div>
              ))}
            </div>

            <div className="book-detail-description">
              <h3>Description</h3>
              <p>{book.description}</p>
            </div>

            {actionError && <Alert key={actionError} type="error" message={actionError} />}

            <div className="book-actions">
              {isAuthenticated ? (
                <>
                  <label className="reading-status">
                    Reading list{' '}
                    <select className="form-control" value={readingStatus || ''} onChange={(e) => setStatus(e.target.value)}>
                      <option value="">Not on my list</option>
                      <option value="want">Want to read</option>
                      <option value="reading">Reading</option>
                      <option value="finished">Finished</option>
                    </select>
                  </label>
                  {!userReview && (
                    <Button onClick={() => setShowReviewForm(!showReviewForm)}>Write a Review</Button>
                  )}
                  {userReview && <span className="text-muted">You have reviewed this book.</span>}
                </>
              ) : (
                <p><Link to="/login">Sign in</Link> to review this book or add it to your reading list.</p>
              )}

              {user?.role === 'admin' && (
                <>
                  <Button to={`/admin/books/edit/${book._id}`} variant="outline">
                    <FaEdit /> Edit Book
                  </Button>
                  <Button variant="danger" onClick={handleRemove}>
                    <FaTrash /> Remove Book
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>

        {showReviewForm && !userReview && (
          <div className="review-form-container">
            <h3>Write Your Review</h3>
            <ReviewForm
              bookId={book._id}
              onSuccess={() => { setShowReviewForm(false); setRefreshKey((key) => key + 1); load(); }}
              onCancel={() => setShowReviewForm(false)}
            />
          </div>
        )}

        <div className="reviews-section">
          <h2 className="section-title">Reviews</h2>
          <ReviewList key={book._id} bookId={book._id} refreshKey={refreshKey} onChange={load} />
        </div>
      </Container>
    </div>
  );
};

export default BookDetailPage;
