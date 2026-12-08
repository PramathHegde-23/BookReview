import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Alert from '../ui/Alert';
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';

const ModerationPanel = () => {
  const [reviews, setReviews] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await axios.get('/api/reviews/moderation');
      setReviews(res.data.reviews);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load reported reviews');
      setReviews([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const decide = async (id, action) => {
    setError('');
    try {
      await axios.put(`/api/reviews/${id}/moderate`, { action });
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update the review');
    }
  };

  if (!reviews) return <Spinner />;

  return (
    <div>
      <div className="section-header">
        <h2>Reported Reviews</h2>
      </div>
      {error && <Alert key={error} type="error" message={error} />}
      {reviews.length === 0 && <div className="empty-state"><p>No reviews are waiting for a decision.</p></div>}

      {reviews.map((review) => (
        <div key={review._id} className="review-card">
          <p>
            <strong>{review.userId?.username}</strong> on{' '}
            <Link to={`/books/${review.bookId?._id}`}>{review.bookId?.title}</Link>
            {' '}· {review.reportCount} report{review.reportCount > 1 ? 's' : ''}
            {!review.isVisible && ' · currently hidden'}
          </p>
          <p>{review.comment}</p>
          <ul>
            {review.reports.map((report, i) => <li key={i} className="text-muted">{report.reason}</li>)}
          </ul>
          <div className="book-actions">
            <Button onClick={() => decide(review._id, 'keep')}>Keep review</Button>
            <Button variant="danger" onClick={() => decide(review._id, 'remove')}>Remove review</Button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ModerationPanel;
