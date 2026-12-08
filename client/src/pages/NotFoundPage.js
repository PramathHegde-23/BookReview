import React from 'react';
import { Link } from 'react-router-dom';
import { FaHome, FaSearch, FaBook } from 'react-icons/fa';
import Container from '../components/layout/Container';
import Button from '../components/ui/Button';

const NotFoundPage = () => {
  return (
    <Container>
      <div className="not-found-page">
        <div className="not-found-content">
          <h1>404</h1>
          <h2>Page Not Found</h2>
          <p>The page you are looking for doesn't exist or has been moved.</p>
          
          <div className="not-found-actions">
            <Button to="/" variant="primary">
              <FaHome /> Go Home
            </Button>
            <Button to="/books" variant="secondary">
              <FaBook /> Browse Books
            </Button>
          </div>
          
          <div className="not-found-search">
            <h3>Looking for something specific?</h3>
            <Link to="/books" className="search-link">
              <FaSearch /> Search our collection
            </Link>
          </div>
        </div>
      </div>
    </Container>
  );
};

export default NotFoundPage;