const express = require('express');
const { body, query, validationResult } = require('express-validator');
const Review = require('../models/Review');
const Book = require('../models/Book');
const User = require('../models/User');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/reviews
// @desc    Get reviews for a book with pagination and filtering
// @access  Public
router.get('/', [
  query('bookId')
    .notEmpty()
    .withMessage('Book ID is required')
    .isMongoId()
    .withMessage('Invalid book ID'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50'),
  query('sortBy')
    .optional()
    .isIn(['createdAt', 'rating', 'helpfulVotes'])
    .withMessage('Invalid sort field'),
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Sort order must be asc or desc'),
  query('minRating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Minimum rating must be between 1 and 5'),
  query('maxRating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Maximum rating must be between 1 and 5')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      bookId,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      minRating,
      maxRating
    } = req.query;

    // Check if book exists
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // Get reviews with pagination and filtering
    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sortBy,
      sortOrder,
      minRating,
      maxRating
    };

    const reviews = await Review.getBookReviews(bookId, options);

    // Count total reviews for pagination
    const query = { bookId, isVisible: true };
    if (minRating || maxRating) {
      query.rating = {};
      if (minRating) query.rating.$gte = parseInt(minRating);
      if (maxRating) query.rating.$lte = parseInt(maxRating);
    }

    const total = await Review.countDocuments(query);
    const totalPages = Math.ceil(total / parseInt(limit));
    const hasMore = parseInt(page) < totalPages;
    const hasPrev = parseInt(page) > 1;

    // Get rating distribution
    const ratingDistribution = book.ratingDistribution;

    res.json({
      reviews,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages,
        hasMore,
        hasPrev
      },
      ratingDistribution,
      averageRating: book.averageRating
    });
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ message: 'Server error while fetching reviews' });
  }
});

// @route   GET /api/reviews/user/:userId
// @desc    Get reviews by a user
// @access  Public
router.get('/user/:userId', [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50'),
  query('sortBy')
    .optional()
    .isIn(['createdAt', 'rating', 'helpfulVotes'])
    .withMessage('Invalid sort field'),
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Sort order must be asc or desc')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const { userId } = req.params;

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get user reviews with pagination
    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sortBy,
      sortOrder
    };

    const reviews = await Review.getUserReviews(userId, options);

    // Count total reviews for pagination
    const total = await Review.countDocuments({ userId, isVisible: true });
    const totalPages = Math.ceil(total / parseInt(limit));
    const hasMore = parseInt(page) < totalPages;
    const hasPrev = parseInt(page) > 1;

    res.json({
      reviews,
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
    console.error('Get user reviews error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'User not found' });
    }
    res.status(500).json({ message: 'Server error while fetching user reviews' });
  }
});

// @route   GET /api/reviews/moderation
// @desc    Reviews that have open reports
// @access  Private (admin only)
router.get('/moderation', [authenticate, requireAdmin], async (req, res) => {
  try {
    const reviews = await Review.find({ reportCount: { $gt: 0 }, hiddenBy: { $nin: ['author', 'admin'] } })
      .select('+reports')
      .populate('userId', 'username')
      .populate('bookId', 'title')
      .sort({ reportCount: -1, createdAt: -1 })
      .limit(100);

    // toObject keeps the report reasons, which the public JSON leaves out
    res.json({ reviews: reviews.map((review) => review.toObject()) });
  } catch (error) {
    console.error('Moderation queue error:', error);
    res.status(500).json({ message: 'Server error while fetching reported reviews' });
  }
});

// @route   PUT /api/reviews/:id/moderate
// @desc    Keep (clear reports) or remove a reported review
// @access  Private (admin only)
router.put('/:id/moderate', [
  authenticate,
  requireAdmin,
  body('action').isIn(['keep', 'remove']).withMessage('Action must be keep or remove')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const review = await Review.findById(req.params.id);
    if (!review || review.hiddenBy === 'author') {
      return res.status(404).json({ message: 'Review not found' });
    }

    const keep = req.body.action === 'keep';
    const wasCounted = review.hiddenBy !== 'admin';
    review.isVisible = keep;
    review.hiddenBy = keep ? null : 'admin';
    // Past reporters stay on record so they cannot report the same review again
    if (keep) review.reportCount = 0;
    await review.save();

    if (!keep && wasCounted) {
      await User.findByIdAndUpdate(review.userId, { $inc: { totalReviews: -1 } });
    }

    res.json({ message: keep ? 'Review kept' : 'Review removed' });
  } catch (error) {
    console.error('Moderate review error:', error);
    res.status(500).json({ message: 'Server error while moderating review' });
  }
});

// @route   GET /api/reviews/:id
// @desc    Get a review by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const review = await Review.findById(req.params.id)
      .populate('userId', 'username firstName lastName avatar')
      .populate('bookId', 'title author coverImage');

    if (!review || !review.isVisible) {
      return res.status(404).json({ message: 'Review not found' });
    }

    res.json({ review });
  } catch (error) {
    console.error('Get review error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Review not found' });
    }
    res.status(500).json({ message: 'Server error while fetching review' });
  }
});

// @route   POST /api/reviews
// @desc    Create a new review
// @access  Private
router.post('/', [
  authenticate,
  body('bookId')
    .notEmpty()
    .withMessage('Book ID is required')
    .isMongoId()
    .withMessage('Invalid book ID'),
  body('rating')
    .notEmpty()
    .withMessage('Rating is required')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('comment')
    .notEmpty()
    .withMessage('Review comment is required')
    .isLength({ min: 10, max: 2000 })
    .withMessage('Review must be between 10 and 2000 characters'),
  body('title')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Title cannot exceed 100 characters'),
  body('pros')
    .optional()
    .isArray()
    .withMessage('Pros must be an array'),
  body('cons')
    .optional()
    .isArray()
    .withMessage('Cons must be an array'),
  body('recommended')
    .optional()
    .isBoolean()
    .withMessage('Recommended must be a boolean'),
  body('spoilerAlert')
    .optional()
    .isBoolean()
    .withMessage('Spoiler alert must be a boolean'),
  body('readingProgress')
    .optional()
    .isIn(['completed', 'in-progress', 'dnf'])
    .withMessage('Invalid reading progress')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      bookId,
      rating,
      title,
      comment,
      pros,
      cons,
      recommended,
      spoilerAlert,
      readingProgress,
      tags
    } = req.body;

    // Check if book exists
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // Check if user has already reviewed this book
    const existingReview = await Review.findOne({
      bookId,
      userId: req.user._id
    });

    if (existingReview && existingReview.hiddenBy !== 'author') {
      return res.status(400).json({
        message: existingReview.isVisible
          ? 'You have already reviewed this book. Please edit your existing review.'
          : 'Your review of this book was hidden by moderation.'
      });
    }

    // A deleted review is reused, because there is one review per user per book
    const review = existingReview || new Review({ bookId, userId: req.user._id });
    review.set({
      isVisible: true,
      hiddenBy: null,
      rating,
      title,
      comment,
      pros,
      cons,
      recommended,
      spoilerAlert,
      readingProgress,
      tags
    });

    await review.save();

    // Update user's review count
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { totalReviews: 1 }
    });

    res.status(201).json({
      message: 'Review submitted successfully',
      review
    });
  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({ message: 'Server error while creating review' });
  }
});

// @route   PUT /api/reviews/:id
// @desc    Update a review
// @access  Private (owner or admin)
router.put('/:id', [
  authenticate,
  body('rating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('comment')
    .optional()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Review must be between 10 and 2000 characters'),
  body('title')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Title cannot exceed 100 characters'),
  body('pros')
    .optional()
    .isArray()
    .withMessage('Pros must be an array'),
  body('cons')
    .optional()
    .isArray()
    .withMessage('Cons must be an array'),
  body('recommended')
    .optional()
    .isBoolean()
    .withMessage('Recommended must be a boolean'),
  body('spoilerAlert')
    .optional()
    .isBoolean()
    .withMessage('Spoiler alert must be a boolean'),
  body('readingProgress')
    .optional()
    .isIn(['completed', 'in-progress', 'dnf'])
    .withMessage('Invalid reading progress')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Find review
    const review = await Review.findById(req.params.id);

    if (!review || !review.isVisible) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Check if user owns the review or is admin
    if (review.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this review' });
    }

    // Update fields if provided
    const updateFields = [
      'rating', 'title', 'comment', 'pros', 'cons',
      'recommended', 'spoilerAlert', 'readingProgress', 'tags'
    ];

    updateFields.forEach(field => {
      if (req.body[field] !== undefined) {
        review[field] = req.body[field];
      }
    });

    await review.save();

    res.json({
      message: 'Review updated successfully',
      review
    });
  } catch (error) {
    console.error('Update review error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Review not found' });
    }
    res.status(500).json({ message: 'Server error while updating review' });
  }
});

// @route   DELETE /api/reviews/:id
// @desc    Delete a review
// @access  Private (owner or admin)
router.delete('/:id', [authenticate], async (req, res) => {
  try {
    // Find review
    const review = await Review.findById(req.params.id);

    if (!review || !review.isVisible) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Check if user owns the review or is admin
    if (review.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this review' });
    }

    // Instead of deleting, mark as invisible
    review.isVisible = false;
    review.hiddenBy = review.userId.equals(req.user._id) ? 'author' : 'admin';
    await review.save();

    // Update user's review count
    await User.findByIdAndUpdate(review.userId, {
      $inc: { totalReviews: -1 }
    });

    res.json({ message: 'Review deleted successfully' });
  } catch (error) {
    console.error('Delete review error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Review not found' });
    }
    res.status(500).json({ message: 'Server error while deleting review' });
  }
});

// One vote per account. Voting the other way changes the earlier vote instead of adding one.
const vote = (helpful) => async (req, res) => {
  try {
    const review = await Review.findById(req.params.id).select('+votes');

    if (!review || !review.isVisible) {
      return res.status(404).json({ message: 'Review not found' });
    }
    if (review.userId.equals(req.user._id)) {
      return res.status(400).json({ message: 'You cannot vote on your own review' });
    }

    const existing = review.votes.find((v) => v.userId.equals(req.user._id));
    if (existing && existing.helpful === helpful) {
      return res.status(400).json({ message: 'You have already voted on this review' });
    }

    if (existing) {
      existing.helpful = helpful;
      review.helpfulVotes = Math.max(0, review.helpfulVotes + (helpful ? 1 : -1));
    } else {
      review.votes.push({ userId: req.user._id, helpful });
      review.totalVotes += 1;
      if (helpful) review.helpfulVotes += 1;
    }
    await review.save();

    res.json({
      message: 'Thanks for your feedback',
      helpfulVotes: review.helpfulVotes,
      totalVotes: review.totalVotes
    });
  } catch (error) {
    console.error('Vote error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Review not found' });
    }
    res.status(500).json({ message: 'Server error while saving your vote' });
  }
};

// @route   POST /api/reviews/:id/helpful and /:id/unhelpful
// @access  Private
router.post('/:id/helpful', [authenticate], vote(true));
router.post('/:id/unhelpful', [authenticate], vote(false));

// @route   POST /api/reviews/:id/report
// @desc    Report a review
// @access  Private
router.post('/:id/report', [
  authenticate,
  body('reason')
    .trim()
    .notEmpty()
    .withMessage('Report reason is required')
    .isLength({ max: 500 })
    .withMessage('Reason cannot exceed 500 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const review = await Review.findById(req.params.id).select('+reports');

    if (!review || !review.isVisible) {
      return res.status(404).json({ message: 'Review not found' });
    }
    if (review.userId.equals(req.user._id)) {
      return res.status(400).json({ message: 'You cannot report your own review' });
    }
    if (review.reports.some((report) => report.userId.equals(req.user._id))) {
      return res.status(400).json({ message: 'You have already reported this review' });
    }

    review.reports.push({ userId: req.user._id, reason: req.body.reason });
    review.reportCount += 1;

    // Hidden after five different people report it, until an admin decides
    if (review.reportCount >= 5) {
      review.isVisible = false;
      review.hiddenBy = 'reports';
    }
    await review.save();

    res.json({ message: 'Review reported. Thank you.' });
  } catch (error) {
    console.error('Report review error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Review not found' });
    }
    res.status(500).json({ message: 'Server error while reporting review' });
  }
});

module.exports = router;
