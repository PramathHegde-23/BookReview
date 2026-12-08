import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaSearch } from 'react-icons/fa';
import Container from '../components/layout/Container';
import BookCard from '../components/books/BookCard';
import { useBooks } from '../context/BookContext';
import Spinner from '../components/ui/Spinner';
import Alert from '../components/ui/Alert';
import Recommendations from '../components/books/Recommendations';
import { useAuth } from '../context/AuthContext';

const HomePage = () => {
  const { featuredBooks, loading, error, getFeaturedBooks } = useBooks();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [searchTerm, setSearchTerm] = React.useState('');

  useEffect(() => {
    getFeaturedBooks();
    // eslint-disable-next-line
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/books?search=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <Container>
          <h1>Discover Your Next Favorite Book</h1>
          <p>
            Join our community of book lovers. Read and write reviews, rate books, and connect with fellow readers.
          </p>
          <form onSubmit={handleSearch} className="search-bar">
            <input
              type="text"
              placeholder="Search by title, author, or genre..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <button type="submit" className="btn btn-primary search-btn">
              <FaSearch className="search-icon" /> Search
            </button>
          </form>
        </Container>
      </section>

      {isAuthenticated && <Recommendations />}

      {/* Featured Books Section */}
      <section className="featured-books">
        <Container>
          <h2 className="section-title">Featured Books</h2>

          {loading ? (
            <div className="text-center">
              <Spinner size="large" />
            </div>
          ) : error ? (
            <Alert type="error" message={error} />
          ) : featuredBooks.length === 0 ? (
            <div className="text-center">
              <p>No featured books available at the moment.</p>
            </div>
          ) : (
            <div className="book-grid">
              {featuredBooks.map((book) => (
                <BookCard key={book._id} book={book} />
              ))}
            </div>
          )}

          <div className="text-center mt-4">
            <Link to="/books" className="btn btn-outline">
              View All Books
            </Link>
          </div>
        </Container>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works">
        <Container>
          <h2 className="section-title">How It Works</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">📚</div>
              <h3>Discover</h3>
              <p>Browse our extensive collection of books across various genres and find your next read.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">⭐</div>
              <h3>Review</h3>
              <p>Share your thoughts and rate books to help others find their perfect match.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">👥</div>
              <h3>Connect</h3>
              <p>Join a community of book lovers and discover recommendations from like-minded readers.</p>
            </div>
          </div>
        </Container>
      </section>

      {/* Popular Genres Section */}
      <section className="popular-genres">
        <Container>
          <h2 className="section-title">Popular Genres</h2>
          <div className="genres-grid">
            {[
              { name: 'Fiction', icon: '📖' },
              { name: 'Mystery', icon: '🔍' },
              { name: 'Science Fiction', icon: '🚀' },
              { name: 'Romance', icon: '❤️' },
              { name: 'Fantasy', icon: '🧙' },
              { name: 'Biography', icon: '👤' },
              { name: 'History', icon: '🏛️' },
              { name: 'Self-Help', icon: '🧠' }
            ].map((genre) => (
              <Link 
                key={genre.name} 
                to={`/books?genre=${encodeURIComponent(genre.name)}`} 
                className="genre-card"
              >
                <span className="genre-icon">{genre.icon}</span>
                <h3>{genre.name}</h3>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* Call to Action Section */}
      {!isAuthenticated && <section className="cta-section">
        <Container>
          <div className="cta-content">
            <h2>Ready to start your reading journey?</h2>
            <p>Join our community today and discover books that will change your life.</p>
            <div className="cta-buttons">
              <Link to="/register" className="btn btn-primary btn-lg">
                Sign Up Now
              </Link>
              <Link to="/books" className="btn btn-outline btn-lg">
                Browse Books
              </Link>
            </div>
          </div>
        </Container>
      </section>}
    </div>
  );
};

export default HomePage;