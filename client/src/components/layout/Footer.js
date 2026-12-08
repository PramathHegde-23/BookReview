import React from 'react';
import { Link } from 'react-router-dom';
import { FaBook } from 'react-icons/fa';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-container">
          <div className="footer-section">
            <Link to="/" className="logo">
              <FaBook size={24} />
              <h3>BookReview</h3>
            </Link>
            <p>
              Discover your next favorite book with our community of readers. Read reviews, rate books, and share your thoughts.
            </p>
          </div>

          <div className="footer-section">
            <h3>Explore</h3>
            <ul className="footer-links">
              <li className="footer-link">
                <Link to="/books">All Books</Link>
              </li>
              <li className="footer-link">
                <Link to="/books?genre=Fiction">Fiction</Link>
              </li>
              <li className="footer-link">
                <Link to="/books?genre=Non-Fiction">Non-Fiction</Link>
              </li>
              <li className="footer-link">
                <Link to="/books?genre=Mystery">Mystery</Link>
              </li>
              <li className="footer-link">
                <Link to="/books?genre=Science Fiction">Science Fiction</Link>
              </li>
            </ul>
          </div>

          <div className="footer-section">
            <h3>Account</h3>
            <ul className="footer-links">
              <li className="footer-link">
                <Link to="/login">Login</Link>
              </li>
              <li className="footer-link">
                <Link to="/register">Register</Link>
              </li>
              <li className="footer-link">
                <Link to="/profile">Profile</Link>
              </li>
              <li className="footer-link">
                <Link to="/profile?tab=reviews">My Reviews</Link>
              </li>
              <li className="footer-link">
                <Link to="/profile?tab=reading">Reading List</Link>
              </li>
            </ul>
          </div>

        </div>

        <div className="footer-bottom">
          <p>&copy; {currentYear} BookReview. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;