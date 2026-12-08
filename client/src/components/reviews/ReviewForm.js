import React, { useState } from 'react';
import { FaStar } from 'react-icons/fa';
import Button from '../ui/Button';
import Alert from '../ui/Alert';
import { useReviews } from '../../context/ReviewContext';

const toLines = (list) => (list || []).join('\n');
const toList = (text) => text.split('\n').map((line) => line.trim()).filter(Boolean);

// Pass bookId to write a new review, or review to edit an existing one
const ReviewForm = ({ bookId, review, onSuccess, onCancel }) => {
  const { addReview, updateReview } = useReviews();
  const [form, setForm] = useState({
    rating: review?.rating || 0,
    title: review?.title || '',
    comment: review?.comment || '',
    pros: toLines(review?.pros),
    cons: toLines(review?.cons),
    recommended: review?.recommended ?? true,
    spoilerAlert: review?.spoilerAlert || false,
    readingProgress: review?.readingProgress || 'completed'
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.rating) return setError('Please select a rating');
    if (form.comment.trim().length < 10) return setError('Your review needs at least 10 characters');

    setError('');
    setSaving(true);
    const payload = { ...form, pros: toList(form.pros), cons: toList(form.cons) };
    try {
      if (review) await updateReview(review._id, payload);
      else await addReview({ ...payload, bookId });
      onSuccess?.();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save your review');
      setSaving(false);
    }
  };

  return (
    <div className="review-form-wrapper">
      {error && <Alert key={error} type="error" message={error} />}

      <form onSubmit={handleSubmit} className="review-form">
        <div className="form-group">
          <span>Your Rating</span>
          <div className="star-input">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                type="button"
                key={star}
                className={form.rating >= star ? 'active' : ''}
                onClick={() => setForm({ ...form, rating: star })}
                aria-label={`${star} star${star > 1 ? 's' : ''}`}
              >
                <FaStar />
              </button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="title">Review Title (optional)</label>
          <input id="title" name="title" className="form-control" maxLength={100} value={form.title} onChange={handleChange} />
        </div>

        <div className="form-group">
          <label htmlFor="comment">Your Review</label>
          <textarea id="comment" name="comment" className="form-control" rows="5" maxLength={2000} value={form.comment} onChange={handleChange} required />
        </div>

        <div className="form-group">
          <label htmlFor="pros">Pros (optional, one per line)</label>
          <textarea id="pros" name="pros" className="form-control" rows="3" value={form.pros} onChange={handleChange} />
        </div>

        <div className="form-group">
          <label htmlFor="cons">Cons (optional, one per line)</label>
          <textarea id="cons" name="cons" className="form-control" rows="3" value={form.cons} onChange={handleChange} />
        </div>

        <div className="form-group">
          <label htmlFor="readingProgress">Reading Progress</label>
          <select id="readingProgress" name="readingProgress" className="form-control" value={form.readingProgress} onChange={handleChange}>
            <option value="completed">Completed</option>
            <option value="in-progress">Currently reading</option>
            <option value="dnf">Did not finish</option>
          </select>
        </div>

        <label className="form-check">
          <input type="checkbox" name="recommended" checked={form.recommended} onChange={handleChange} /> I recommend this book
        </label>
        <label className="form-check">
          <input type="checkbox" name="spoilerAlert" checked={form.spoilerAlert} onChange={handleChange} /> This review contains spoilers
        </label>

        <div className="review-form-footer">
          <Button variant="outline" onClick={onCancel}>Cancel</Button>
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving...' : review ? 'Update Review' : 'Submit Review'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default ReviewForm;
