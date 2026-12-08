import React from 'react';
import { Link } from 'react-router-dom';
import { FaRegClock } from 'react-icons/fa';
import Rating from '../ui/Rating';
import { DEFAULT_COVER, useFallbackCover } from '../../utils/covers';

const BookCard = ({ book }) => {
  // Format date
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="book-card">
      <div className="book-cover">
        <Link to={`/books/${book._id}`}>
          <img 
            src={book.coverImage || DEFAULT_COVER}
            alt={`${book.title} cover`}
            onError={useFallbackCover}
          />
        </Link>
      </div>
      <div className="book-info">
        <h3 className="book-title">
          <Link to={`/books/${book._id}`}>{book.title}</Link>
        </h3>
        <p className="book-author">{book.author}</p>

        <div className="book-rating">
          <Rating value={book.averageRating} />
          <span className="rating-count">({book.totalReviews} reviews)</span>
        </div>

        {book.genre && (
          <span className="book-genre">{book.genre}</span>
        )}

        <div className="book-footer">
          <span className="book-date">
            <FaRegClock className="icon" />
            {formatDate(book.publishedDate)}
          </span>
          <Link to={`/books/${book._id}`} className="btn btn-sm btn-outline">
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
};

export default BookCard;