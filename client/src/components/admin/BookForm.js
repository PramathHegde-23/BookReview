import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaBook, FaUser, FaCalendarAlt, FaLanguage, FaTag, FaBuilding, FaBarcode, FaDollarSign, FaImage } from 'react-icons/fa';
import Button from '../ui/Button';
import Alert from '../ui/Alert';
import { useBooks, useGenres } from '../../context/BookContext';

const EMPTY = {
  title: '',
  author: '',
  description: '',
  genre: '',
  publishedDate: '',
  language: 'English',
  pages: '',
  publisher: '',
  isbn: '',
  price: '',
  coverImage: '',
  featured: false
};

const toForm = (book) => {
  const form = { ...EMPTY };
  Object.keys(EMPTY).forEach((key) => {
    form[key] = book[key] ?? EMPTY[key];
  });
  form.publishedDate = book.publishedDate ? book.publishedDate.slice(0, 10) : '';
  return form;
};

// Pass book to edit it; leave it out to add a new one
const BookForm = ({ book }) => {
  const navigate = useNavigate();
  const { addBook, updateBook } = useBooks();
  const genres = useGenres('all');

  const [formData, setFormData] = useState(() => (book ? toForm(book) : EMPTY));
  const [formError, setFormError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [lookingUp, setLookingUp] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
    setFormError('');
    setSuccessMessage('');
  };

  // Fill empty or looked-up fields from Open Library
  const handleLookup = async () => {
    setFormError('');
    setSuccessMessage('');
    if (!formData.isbn.trim()) return setFormError('Enter an ISBN first');

    setLookingUp(true);
    try {
      const res = await axios.get(`/api/books/lookup/${encodeURIComponent(formData.isbn.trim())}`);
      const found = Object.fromEntries(Object.entries(res.data.book).filter(([, value]) => value !== ''));
      setFormData((current) => ({ ...current, ...found }));
      setSuccessMessage('Details filled in. Add a genre and description, then check the rest.');
    } catch (err) {
      setFormError(err.response?.data?.message || 'Lookup failed');
    } finally {
      setLookingUp(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const required = [['title', 'Book title'], ['author', 'Author name'], ['description', 'Description'], ['genre', 'Genre'], ['publishedDate', 'Publication date']];
    const missing = required.find(([key]) => !String(formData[key]).trim());
    if (missing) return setFormError(`${missing[1]} is required`);

    setSaving(true);
    try {
      if (book) await updateBook(book._id, formData);
      else await addBook(formData);
      navigate('/admin');
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save book. Please try again.');
      setSaving(false);
    }
  };

  return (
    <div className="book-form-wrapper">
      {formError && <Alert key={formError} type="error" message={formError} />}
      {successMessage && <Alert type="success" message={successMessage} />}

      <form onSubmit={handleSubmit} className="book-form">
        <div className="form-section isbn-lookup">
          <h3>Quick fill</h3>
          <div className="form-group">
            <label htmlFor="isbn">
              <FaBarcode className="input-icon" />
              ISBN
            </label>
            <div className="isbn-row">
              <input
                type="text"
                id="isbn"
                name="isbn"
                value={formData.isbn}
                onChange={handleChange}
                placeholder="10 or 13 digits"
                className="form-control"
              />
              <Button variant="secondary" onClick={handleLookup} disabled={lookingUp}>
                {lookingUp ? 'Looking up...' : 'Look up'}
              </Button>
            </div>
          </div>
        </div>

        <div className="form-section">
          <h3>Basic Information</h3>

          <div className="form-group">
            <label htmlFor="title">
              <FaBook className="input-icon" />
              Book Title
            </label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Enter book title"
              className="form-control"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="author">
              <FaUser className="input-icon" />
              Author
            </label>
            <input
              type="text"
              id="author"
              name="author"
              value={formData.author}
              onChange={handleChange}
              placeholder="Enter author name"
              className="form-control"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter book description"
              className="form-control"
              rows="6"
              required
            ></textarea>
          </div>
        </div>

        <div className="form-section">
          <h3>Classification</h3>

          <div className="form-group">
            <label htmlFor="genre">
              <FaTag className="input-icon" />
              Genre
            </label>
            <div className="genre-input-group">
              <select
                id="genre"
                name="genre"
                value={formData.genre}
                onChange={handleChange}
                className="form-control"
                required
              >
                <option value="">Select a genre</option>
                {genres.map((genre) => (
                  <option key={genre} value={genre}>
                    {genre}
                  </option>
                ))}
              </select>

            </div>
          </div>

          <div className="form-group">
            <label htmlFor="publishedDate">
              <FaCalendarAlt className="input-icon" />
              Publication Date
            </label>
            <input
              type="date"
              id="publishedDate"
              name="publishedDate"
              value={formData.publishedDate}
              onChange={handleChange}
              className="form-control"
            />
          </div>

          <div className="form-group">
            <label htmlFor="language">
              <FaLanguage className="input-icon" />
              Language
            </label>
            <select
              id="language"
              name="language"
              value={formData.language}
              onChange={handleChange}
              className="form-control"
            >
              <option value="English">English</option>
              <option value="Spanish">Spanish</option>
              <option value="French">French</option>
              <option value="German">German</option>
              <option value="Chinese">Chinese</option>
              <option value="Japanese">Japanese</option>
              <option value="Russian">Russian</option>
              <option value="Arabic">Arabic</option>
              <option value="Hindi">Hindi</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        <div className="form-section">
          <h3>Publishing Details</h3>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="pages">
                Pages
              </label>
              <input
                type="number"
                id="pages"
                name="pages"
                value={formData.pages}
                onChange={handleChange}
                placeholder="Number of pages"
                className="form-control"
                min="1"
              />
            </div>

            <div className="form-group">
              <label htmlFor="publisher">
                <FaBuilding className="input-icon" />
                Publisher
              </label>
              <input
                type="text"
                id="publisher"
                name="publisher"
                value={formData.publisher}
                onChange={handleChange}
                placeholder="Publisher name"
                className="form-control"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="price">
                <FaDollarSign className="input-icon" />
                Price
              </label>
              <input
                type="number"
                id="price"
                name="price"
                value={formData.price}
                onChange={handleChange}
                placeholder="Book price"
                className="form-control"
                min="0"
                step="0.01"
              />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h3>Cover Image</h3>

          <div className="form-group">
            <label htmlFor="coverImage">
              <FaImage className="input-icon" />
              Cover Image URL
            </label>
            <input
              type="url"
              id="coverImage"
              name="coverImage"
              value={formData.coverImage}
              onChange={handleChange}
              placeholder="Enter image URL"
              className="form-control"
            />
          </div>

          {formData.coverImage && (
            <div className="cover-preview">
              <h4>Cover Preview</h4>
              <img 
                src={formData.coverImage} 
                alt="Book cover preview" 
                className="cover-image-preview" 
              />
            </div>
          )}
        </div>

        <label className="form-check">
          <input type="checkbox" name="featured" checked={formData.featured} onChange={handleChange} /> Show on the home page as featured
        </label>

        <div className="form-actions">
          <Button 
            type="button" 
            variant="light" 
            onClick={() => navigate('/admin')}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving...' : book ? 'Update Book' : 'Add Book'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default BookForm;