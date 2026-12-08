const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  bookId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book',
    required: [true, 'Book ID is required']
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot be more than 5'],
    validate: {
      validator: function(v) {
        return Number.isInteger(v);
      },
      message: 'Rating must be a whole number'
    }
  },
  title: {
    type: String,
    trim: true,
    maxlength: [100, 'Review title cannot exceed 100 characters']
  },
  comment: {
    type: String,
    required: [true, 'Review comment is required'],
    trim: true,
    minlength: [10, 'Review must be at least 10 characters long'],
    maxlength: [2000, 'Review cannot exceed 2000 characters']
  },
  pros: [{
    type: String,
    trim: true,
    maxlength: [200, 'Pro point cannot exceed 200 characters']
  }],
  cons: [{
    type: String,
    trim: true,
    maxlength: [200, 'Con point cannot exceed 200 characters']
  }],
  recommended: {
    type: Boolean,
    default: true
  },
  spoilerAlert: {
    type: Boolean,
    default: false
  },
  readingProgress: {
    type: String,
    enum: ['completed', 'in-progress', 'dnf'], // dnf = did not finish
    default: 'completed'
  },
  helpfulVotes: {
    type: Number,
    default: 0,
    min: [0, 'Helpful votes cannot be negative']
  },
  totalVotes: {
    type: Number,
    default: 0,
    min: [0, 'Total votes cannot be negative']
  },
  isEdited: {
    type: Boolean,
    default: false
  },
  editedAt: {
    type: Date
  },
  isVisible: {
    type: Boolean,
    default: true
  },
  reportCount: {
    type: Number,
    default: 0,
    min: [0, 'Report count cannot be negative']
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true,
    maxlength: [30, 'Tag cannot exceed 30 characters']
  }],
  // Why a review is hidden: its author deleted it, enough people reported it, or an admin removed it
  hiddenBy: {
    type: String,
    enum: ['author', 'reports', 'admin', null],
    default: null
  },
  // Private bookkeeping so each account can vote and report only once
  votes: {
    type: [{ userId: mongoose.Schema.Types.ObjectId, helpful: Boolean, _id: false }],
    select: false
  },
  reports: {
    type: [{ userId: mongoose.Schema.Types.ObjectId, reason: String, createdAt: { type: Date, default: Date.now }, _id: false }],
    select: false
  }
}, {
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (doc, ret) => {
      delete ret.votes;
      delete ret.reports;
      return ret;
    }
  },
  toObject: { virtuals: true }
});

// Virtual for helpfulness percentage
reviewSchema.virtual('helpfulnessPercentage').get(function() {
  return this.totalVotes > 0 ? Math.round((this.helpfulVotes / this.totalVotes) * 100) : 0;
});

// Virtual for formatted date
reviewSchema.virtual('formattedDate').get(function() {
  return this.createdAt ? this.createdAt.toLocaleDateString() : '';
});

// Virtual for time since creation
reviewSchema.virtual('timeAgo').get(function() {
  if (!this.createdAt) return '';
  
  const now = new Date();
  const diffTime = Math.abs(now - this.createdAt);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 1) return '1 day ago';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
  return `${Math.floor(diffDays / 365)} years ago`;
});

// Compound index to ensure one review per user per book
reviewSchema.index({ bookId: 1, userId: 1 }, { unique: true });

// Other indexes for better query performance
reviewSchema.index({ bookId: 1, createdAt: -1 });
reviewSchema.index({ userId: 1, createdAt: -1 });
reviewSchema.index({ rating: -1 });
reviewSchema.index({ helpfulVotes: -1 });
reviewSchema.index({ isVisible: 1 });

// Pre-save middleware to set editedAt when review is modified
reviewSchema.pre('save', function(next) {
  const contentFields = ['rating', 'title', 'comment', 'pros', 'cons', 'recommended', 'spoilerAlert', 'readingProgress'];
  if (!this.isNew && contentFields.some((field) => this.isModified(field))) {
    this.isEdited = true;
    this.editedAt = new Date();
  }
  next();
});

// Post-save middleware to update book rating statistics
reviewSchema.post('save', async function() {
  try {
    const Book = mongoose.model('Book');
    const book = await Book.findById(this.bookId);
    if (book) {
      await book.updateRatingStats();
    }
  } catch (error) {
    console.error('Error updating book rating stats:', error);
  }
});

// Post-remove middleware to update book rating statistics
reviewSchema.post('remove', async function() {
  try {
    const Book = mongoose.model('Book');
    const book = await Book.findById(this.bookId);
    if (book) {
      await book.updateRatingStats();
    }
  } catch (error) {
    console.error('Error updating book rating stats after review deletion:', error);
  }
});

// Static method to get reviews for a book with pagination
reviewSchema.statics.getBookReviews = function(bookId, options = {}) {
  const {
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    minRating,
    maxRating
  } = options;

  const query = { bookId, isVisible: true };

  // Rating filter
  if (minRating || maxRating) {
    query.rating = {};
    if (minRating) query.rating.$gte = parseInt(minRating);
    if (maxRating) query.rating.$lte = parseInt(maxRating);
  }

  const skip = (page - 1) * limit;
  const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

  return this.find(query)
    .populate('userId', 'username firstName lastName avatar')
    .sort(sort)
    .skip(skip)
    .limit(parseInt(limit));
};

// Static method to get user reviews
reviewSchema.statics.getUserReviews = function(userId, options = {}) {
  const {
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    sortOrder = 'desc'
  } = options;

  const skip = (page - 1) * limit;
  const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

  return this.find({ userId, isVisible: true })
    .populate('bookId', 'title author coverImage averageRating')
    .sort(sort)
    .skip(skip)
    .limit(parseInt(limit));
};

// Instance method to check if user can edit this review
reviewSchema.methods.canEdit = function(userId) {
  return this.userId.toString() === userId.toString();
};

module.exports = mongoose.model('Review', reviewSchema);