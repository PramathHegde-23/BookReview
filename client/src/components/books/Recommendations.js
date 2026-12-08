import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Container from '../layout/Container';
import BookCard from './BookCard';

const Recommendations = () => {
  const [books, setBooks] = useState([]);

  useEffect(() => {
    // The home page still works if suggestions fail, so just leave the section out
    axios.get('/api/books/recommendations').then((res) => setBooks(res.data.books)).catch(() => {});
  }, []);

  if (!books.length) return null;

  return (
    <section className="featured-books recommendations">
      <Container>
        <h2 className="section-title">Recommended For You</h2>
        <div className="book-grid">
          {books.map((book) => (
            <div key={book._id} className="recommendation">
              <p className="recommendation-reason">{book.reason}</p>
              <BookCard book={book} />
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
};

export default Recommendations;
