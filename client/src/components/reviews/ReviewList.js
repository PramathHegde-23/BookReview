import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaThumbsUp, FaThumbsDown, FaFlag, FaEdit, FaTrash } from 'react-icons/fa';
import Rating from '../ui/Rating';
import Pagination from '../ui/Pagination';
import Alert from '../ui/Alert';
import Spinner from '../ui/Spinner';
import ReviewForm from './ReviewForm';
import { useReviews } from '../../context/ReviewContext';
import { useAuth } from '../../context/AuthContext';

const SORTS = {
  newest: { label: 'Newest', sortBy: 'createdAt', sortOrder: 'desc' },
  oldest: { label: 'Oldest', sortBy: 'createdAt', sortOrder: 'asc' },
  highest: { label: 'Highest rating', sortBy: 'rating', sortOrder: 'desc' },
  lowest: { label: 'Lowest rating', sortBy: 'rating', sortOrder: 'asc' },
  helpful: { label: 'Most helpful', sortBy: 'helpfulVotes', sortOrder: 'desc' }
};

const formatDate = (value) =>
  new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

// Pass bookId to list a book's reviews, or userId to list one person's reviews
const ReviewList = ({ bookId, userId, onChange, refreshKey }) => {
  const { getBookReviews, getUserReviews, voteReview, reportReview, deleteReview } = useReviews();
  const { user, isAuthenticated } = useAuth();

  const [reviews, setReviews] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 0 });
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState('newest');
  const [stars, setStars] = useState(0);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);
  const [revealed, setRevealed] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [reporting, setReporting] = useState({ id: null, reason: '' });

  const load = useCallback(async () => {
    const { sortBy, sortOrder } = SORTS[sort];
    const params = { page, limit: 10, sortBy, sortOrder };
    if (stars) Object.assign(params, { minRating: stars, maxRating: stars });

    try {
      const result = bookId ? await getBookReviews(bookId, params) : await getUserReviews(userId, params);
      setReviews(result.reviews);
      setPagination(result.pagination);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Could not load reviews' });
    } finally {
      setLoading(false);
    }
  }, [bookId, userId, page, sort, stars, getBookReviews, getUserReviews]);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  // Run an action, show its outcome, then reload the list
  const run = async (action, success) => {
    setMessage(null);
    try {
      await action();
      if (success) setMessage({ type: 'success', text: success });
      await load();
      return true;
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Something went wrong' });
      return false;
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this review?')) return;
    if (await run(() => deleteReview(id), 'Review deleted')) onChange?.();
  };

  const handleReport = async (e) => {
    e.preventDefault();
    if (await run(() => reportReview(reporting.id, reporting.reason), 'Thanks, the review has been reported')) {
      setReporting({ id: null, reason: '' });
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="review-list-container">
      {message && (
        <Alert key={message.text} type={message.type} message={message.text} onClose={() => setMessage(null)} />
      )}

      {bookId && (
        <div className="review-filters">
          <label>
            Stars{' '}
            <select value={stars} onChange={(e) => { setStars(Number(e.target.value)); setPage(1); }}>
              <option value={0}>All</option>
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}★</option>)}
            </select>
          </label>
          <label>
            Sort{' '}
            <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }}>
              {Object.entries(SORTS).map(([key, s]) => <option key={key} value={key}>{s.label}</option>)}
            </select>
          </label>
        </div>
      )}

      {reviews.length === 0 && (
        <div className="no-reviews">
          <p>{stars ? 'No reviews with that rating.' : bookId ? 'No reviews yet. Be the first!' : 'No reviews yet.'}</p>
        </div>
      )}

      <div className="review-list">
        {reviews.map((review) => {
          // Book lists populate the author; user lists populate the book
          const author = bookId ? review.userId : null;
          const authorId = author?._id || userId;
          const isOwn = user?._id === authorId;
          const hidden = review.spoilerAlert && !isOwn && !revealed.includes(review._id);

          if (editingId === review._id) {
            return (
              <div key={review._id} className="review-card">
                <ReviewForm
                  review={review}
                  onCancel={() => setEditingId(null)}
                  onSuccess={() => { setEditingId(null); load(); onChange?.(); }}
                />
              </div>
            );
          }

          return (
            <div key={review._id} className="review-card">
              <div className="review-header">
                <div className="reviewer-info">
                  <div className="reviewer-name">
                    {author ? author.username : (
                      <Link to={`/books/${review.bookId?._id}`}>{review.bookId?.title}</Link>
                    )}
                  </div>
                  <div className="review-date">
                    {formatDate(review.createdAt)}{review.isEdited ? ' (edited)' : ''}
                  </div>
                </div>
                <div className="review-rating">
                  <Rating value={review.rating} />
                </div>
              </div>

              {hidden ? (
                <div className="spoiler-warning">
                  <p>This review contains spoilers.</p>
                  <button className="btn btn-outline" onClick={() => setRevealed([...revealed, review._id])}>
                    Show review
                  </button>
                </div>
              ) : (
                <>
                  {review.title && <h3 className="review-title">{review.title}</h3>}
                  <div className="review-content">{review.comment}</div>
                  {(review.pros?.length > 0 || review.cons?.length > 0) && (
                    <div className="review-pros-cons">
                      {['pros', 'cons'].map((kind) => review[kind]?.length > 0 && (
                        <div key={kind} className={`review-${kind}`}>
                          <h4>{kind === 'pros' ? 'Pros' : 'Cons'}</h4>
                          <ul>{review[kind].map((point, i) => <li key={i}>{point}</li>)}</ul>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="review-recommendation">
                    {review.recommended ? 'Recommends this book' : 'Does not recommend this book'}
                  </div>
                </>
              )}

              <div className="review-footer">
                <div className="review-helpful">
                  <span className="helpful-text">
                    {review.helpfulVotes} of {review.totalVotes} found this helpful
                  </span>
                  {isAuthenticated && !isOwn && (
                    <>
                      <button className="helpful-btn" onClick={() => run(() => voteReview(review._id, true))}>
                        <FaThumbsUp /> Helpful
                      </button>
                      <button className="helpful-btn" onClick={() => run(() => voteReview(review._id, false))}>
                        <FaThumbsDown /> Not helpful
                      </button>
                    </>
                  )}
                </div>

                <div className="review-actions">
                  {isAuthenticated && !isOwn && (
                    <button className="btn-link" onClick={() => setReporting({ id: review._id, reason: '' })}>
                      <FaFlag /> Report
                    </button>
                  )}
                  {(isOwn || user?.role === 'admin') && (
                    <>
                      <button className="btn-link" onClick={() => setEditingId(review._id)}>
                        <FaEdit /> Edit
                      </button>
                      <button className="btn-link text-error" onClick={() => handleDelete(review._id)}>
                        <FaTrash /> Delete
                      </button>
                    </>
                  )}
                </div>
              </div>

              {reporting.id === review._id && (
                <form className="report-form" onSubmit={handleReport}>
                  <input
                    className="form-control"
                    placeholder="Why are you reporting this review?"
                    aria-label="Report reason"
                    value={reporting.reason}
                    maxLength={500}
                    onChange={(e) => setReporting({ ...reporting, reason: e.target.value })}
                    required
                  />
                  <button type="submit" className="btn btn-danger">Send report</button>
                  <button type="button" className="btn btn-outline" onClick={() => setReporting({ id: null, reason: '' })}>
                    Cancel
                  </button>
                </form>
              )}
            </div>
          );
        })}
      </div>

      {pagination.totalPages > 1 && (
        <Pagination currentPage={pagination.page} totalPages={pagination.totalPages} onPageChange={setPage} />
      )}
    </div>
  );
};

export default ReviewList;
