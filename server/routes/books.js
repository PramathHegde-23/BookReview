const express = require('express');
const { body, query, validationResult } = require('express-validator');
const Book = require('../models/Book');
const Review = require('../models/Review');
const ReadingEntry = require('../models/ReadingEntry');
const { authenticate, requireAdmin, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Treat user search text literally instead of as a regular expression
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Blank optional values are dropped on create and cleared on update. Empty ISBNs
// would otherwise collide with each other on the unique index.
const normalizeBlanks = (req, res, next) => {
  for (const field of ['isbn', 'coverImage', 'pages', 'price', 'publisher']) {
    if (req.body[field] === '' || req.body[field] === null) {
      if (req.method === 'POST') delete req.body[field];
      else req.body[field] = null;
    }
  }
  next();
};

const GENRES = Book.schema.path('genre').enumValues;

// @route   GET /api/books/genres/all
// @desc    Every genre a book may have
// @access  Public
router.get('/genres/all', (req, res) => {
  res.json({ genres: GENRES });
});

// @route   GET /api/books/recommendations
// @desc    Suggest unread books from the genres this user likes
// @access  Private
router.get('/recommendations', authenticate, async (req, res) => {
  try {
    const [reviews, entries] = await Promise.all([
      Review.find({ userId: req.user._id }).populate('bookId', 'genre'),
      ReadingEntry.find({ userId: req.user._id }).populate('bookId', 'genre')
    ]);

    // Favorite genres count most, then well-rated books, then the reading list
    const weights = {};
    const add = (genre, points) => {
      if (genre) weights[genre] = (weights[genre] || 0) + points;
    };
    req.user.favoriteGenres.forEach((genre) => add(genre, 4));
    reviews.filter((r) => r.rating >= 4).forEach((r) => add(r.bookId?.genre, 2));
    entries.forEach((e) => add(e.bookId?.genre, 1));

    const seen = [...reviews, ...entries].map((item) => item.bookId?._id).filter(Boolean);
    const candidates = await Book.find({ available: true, _id: { $nin: seen } })
      .sort({ averageRating: -1, totalReviews: -1 })
      .limit(500);

    const books = candidates
      .map((book) => ({ book, score: (weights[book.genre] || 0) * 10 + book.averageRating }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map(({ book }) => ({
        ...book.toJSON(),
        reason: weights[book.genre] ? `Because you like ${book.genre}` : 'Popular with readers'
      }));

    res.json({ books });
  } catch (error) {
    console.error('Recommendations error:', error);
    res.status(500).json({ message: 'Server error while building recommendations' });
  }
});

// @route   GET /api/books/lookup/:isbn
// @desc    Fetch book details from Open Library to prefill the add-book form
// @access  Private (admin only)
router.get('/lookup/:isbn', [authenticate, requireAdmin], async (req, res) => {
  const isbn = req.params.isbn.replace(/[\s-]/g, '').toUpperCase();
  if (!/^(\d{9}[\dX]|\d{13})$/.test(isbn)) {
    return res.status(400).json({ message: 'Enter a 10 or 13 digit ISBN' });
  }

  try {
    const response = await fetch(
      `https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`,
      { signal: AbortSignal.timeout(30000) }
    );
    if (!response.ok) throw new Error(`Open Library returned ${response.status}`);

    const data = (await response.json())[`ISBN:${isbn}`];
    if (!data) {
      return res.status(404).json({ message: 'No book found for that ISBN' });
    }

    const year = data.publish_date?.match(/\d{4}/)?.[0];
    const date = new Date(`${data.publish_date} UTC`);
    const publishedDate = !year ? '' : Number.isNaN(date.getTime()) ? `${year}-01-01` : date.toISOString().slice(0, 10);

    res.json({
      book: {
        isbn,
        title: data.title || '',
        author: (data.authors || []).map((a) => a.name).join(', '),
        publisher: data.publishers?.[0]?.name || '',
        publishedDate,
        pages: data.number_of_pages || '',
        coverImage: data.cover?.large || data.cover?.medium || ''
      }
    });
  } catch (error) {
    console.error('ISBN lookup error:', error.message);
    res.status(502).json({ message: 'Could not reach Open Library. Please enter the details by hand.' });
  }
});

// @route   GET /api/books
// @desc    Get all books with pagination, filtering, and search
// @access  Public
router.get('/', [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50'),
  query('genre')
    .optional()
    .isString()
    .withMessage('Genre must be a string'),
  query('minRating')
    .optional()
    .isFloat({ min: 0, max: 5 })
    .withMessage('Minimum rating must be between 0 and 5'),
  query('sortBy')
    .optional()
    .isIn(['title', 'author', 'publishedDate', 'averageRating', 'createdAt'])
    .withMessage('Invalid sort field'),
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Sort order must be asc or desc'),
  query('search')
    .optional()
    .isString()
    .withMessage('Search query must be a string')
], optionalAuth, async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      page = 1,
      limit = 10,
      genre,
      minRating,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      search,
      featured
    } = req.query;

    // Search options
    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      genre,
      minRating,
      sortBy,
      sortOrder
    };

    // Get books
    let books;
    let total;

    if (featured === 'true') {
      // Get featured books
      books = await Book.find({ featured: true, available: true })
        .sort({ [sortBy]: sortOrder === 'desc' ? -1 : 1 })
        .limit(parseInt(limit));

      total = await Book.countDocuments({ featured: true, available: true });
    } else if (search) {
      // Search books
      const term = escapeRegex(search);
      books = await Book.search(term, options);

      // Count total matching documents for pagination
      const searchQuery = {
        $or: [
          { title: { $regex: term, $options: 'i' } },
          { author: { $regex: term, $options: 'i' } },
          { description: { $regex: term, $options: 'i' } },
          { genre: { $regex: term, $options: 'i' } },
          { tags: { $in: [new RegExp(term, 'i')] } }
        ],
        available: true
      };

      if (genre && genre !== 'All') {
        searchQuery.genre = genre;
      }

      if (minRating) {
        searchQuery.averageRating = { $gte: parseFloat(minRating) };
      }

      total = await Book.countDocuments(searchQuery);
    } else {
      // Build query
      const query = { available: true };

      if (genre && genre !== 'All') {
        query.genre = genre;
      }

      if (minRating) {
        query.averageRating = { $gte: parseFloat(minRating) };
      }

      // Get books with pagination
      books = await Book.find(query)
        .sort({ [sortBy]: sortOrder === 'desc' ? -1 : 1 })
        .skip((parseInt(page) - 1) * parseInt(limit))
        .limit(parseInt(limit));

      // Count total documents for pagination
      total = await Book.countDocuments(query);
    }

    // Calculate pagination info
    const totalPages = Math.ceil(total / parseInt(limit));
    const hasMore = parseInt(page) < totalPages;
    const hasPrev = parseInt(page) > 1;

    res.json({
      books,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages,
        hasMore,
        hasPrev
      }
    });
  } catch (error) {
    console.error('Get books error:', error);
    res.status(500).json({ message: 'Server error while fetching books' });
  }
});

// @route   GET /api/books/:id
// @desc    Get book by ID
// @access  Public
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const book = await Book.findById(req.params.id)
      .populate('addedBy', 'username');

    if (!book || (!book.available && req.user?.role !== 'admin')) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // Check if user has reviewed this book
    let userReview = null;
    let readingStatus = null;
    if (req.user) {
      userReview = await Review.findOne({
        bookId: book._id,
        userId: req.user._id,
        hiddenBy: { $ne: 'author' }
      });
      const entry = await ReadingEntry.findOne({ bookId: book._id, userId: req.user._id });
      readingStatus = entry?.status || null;
    }

    res.json({
      book,
      userReview,
      readingStatus
    });
  } catch (error) {
    console.error('Get book error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Book not found' });
    }
    res.status(500).json({ message: 'Server error while fetching book' });
  }
});

// @route   POST /api/books
// @desc    Create a new book
// @access  Private (admin only)
router.post('/', [
  authenticate,
  requireAdmin,
  normalizeBlanks,
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ max: 200 })
    .withMessage('Title cannot exceed 200 characters'),
  body('author')
    .trim()
    .notEmpty()
    .withMessage('Author is required')
    .isLength({ max: 100 })
    .withMessage('Author cannot exceed 100 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters'),
  body('genre')
    .trim()
    .notEmpty()
    .withMessage('Genre is required')
    .bail()
    .isIn(GENRES)
    .withMessage('Choose a genre from the list'),
  body('publishedDate')
    .notEmpty()
    .withMessage('Published date is required')
    .isISO8601()
    .withMessage('Published date must be a valid date'),
  body('isbn')
    .optional({ nullable: true })
    .trim()
    .custom(async (value) => {
      if (!value) return true;

      const existingBook = await Book.findOne({ isbn: value });
      if (existingBook) {
        throw new Error('ISBN already exists');
      }
      return true;
    }),
  body('coverImage')
    .optional({ nullable: true })
    .isURL()
    .withMessage('Cover image must be a valid URL'),
  body('pages')
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage('Pages must be a positive integer'),
  body('price')
    .optional({ nullable: true })
    .isFloat({ min: 0 })
    .withMessage('Price cannot be negative'),
  body('featured')
    .optional()
    .isBoolean()
    .withMessage('Featured must be a boolean')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      title,
      author,
      description,
      genre,
      subGenres,
      publishedDate,
      isbn,
      coverImage,
      publisher,
      language,
      pages,
      price,
      currency,
      featured,
      tags
    } = req.body;

    // Create new book
    const book = new Book({
      title,
      author,
      description,
      genre,
      subGenres,
      publishedDate,
      isbn,
      coverImage,
      publisher,
      language,
      pages,
      price,
      currency,
      featured,
      tags,
      addedBy: req.user._id
    });

    await book.save();

    res.status(201).json({
      message: 'Book created successfully',
      book
    });
  } catch (error) {
    console.error('Create book error:', error);
    res.status(500).json({ message: 'Server error while creating book' });
  }
});

// @route   PUT /api/books/:id
// @desc    Update a book
// @access  Private (admin only)
router.put('/:id', [
  authenticate,
  requireAdmin,
  normalizeBlanks,
  body('title')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Title cannot exceed 200 characters'),
  body('author')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Author cannot exceed 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters'),
  body('genre')
    .optional()
    .trim()
    .isIn(GENRES)
    .withMessage('Choose a genre from the list'),
  body('publishedDate')
    .optional()
    .isISO8601()
    .withMessage('Published date must be a valid date'),
  body('isbn')
    .optional({ nullable: true })
    .trim()
    .custom(async (value, { req }) => {
      if (!value) return true;

      const existingBook = await Book.findOne({ isbn: value });
      if (existingBook && existingBook._id.toString() !== req.params.id) {
        throw new Error('ISBN already exists');
      }
      return true;
    }),
  body('coverImage')
    .optional({ nullable: true })
    .isURL()
    .withMessage('Cover image must be a valid URL'),
  body('pages')
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage('Pages must be a positive integer'),
  body('price')
    .optional({ nullable: true })
    .isFloat({ min: 0 })
    .withMessage('Price cannot be negative'),
  body('featured')
    .optional()
    .isBoolean()
    .withMessage('Featured must be a boolean'),
  body('available')
    .optional()
    .isBoolean()
    .withMessage('Available must be a boolean')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Find book
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // Update fields if provided
    const updateFields = [
      'title', 'author', 'description', 'genre', 'subGenres',
      'publishedDate', 'isbn', 'coverImage', 'publisher', 'language',
      'pages', 'price', 'currency', 'featured', 'available', 'tags'
    ];

    updateFields.forEach(field => {
      if (req.body[field] !== undefined) {
        book[field] = req.body[field];
      }
    });

    await book.save();

    res.json({
      message: 'Book updated successfully',
      book
    });
  } catch (error) {
    console.error('Update book error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Book not found' });
    }
    res.status(500).json({ message: 'Server error while updating book' });
  }
});

// @route   DELETE /api/books/:id
// @desc    Delete a book
// @access  Private (admin only)
router.delete('/:id', [authenticate, requireAdmin], async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // Instead of deleting, mark as unavailable
    book.available = false;
    await book.save();

    res.json({ message: 'Book removed successfully' });
  } catch (error) {
    console.error('Delete book error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Book not found' });
    }
    res.status(500).json({ message: 'Server error while removing book' });
  }
});

// @route   GET /api/books/genres/list
// @desc    Get list of all genres
// @access  Public
router.get('/genres/list', async (req, res) => {
  try {
    const genres = await Book.distinct('genre', { available: true });
    res.json({ genres });
  } catch (error) {
    console.error('Get genres error:', error);
    res.status(500).json({ message: 'Server error while fetching genres' });
  }
});

module.exports = router;