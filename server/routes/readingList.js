const express = require('express');
const mongoose = require('mongoose');
const { body, validationResult } = require('express-validator');
const Book = require('../models/Book');
const User = require('../models/User');
const ReadingEntry = require('../models/ReadingEntry');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

// @route   GET /api/reading-list
// @desc    My reading list and this year's goal progress
router.get('/', async (req, res) => {
  try {
    const entries = await ReadingEntry.find({ userId: req.user._id })
      .populate('bookId', 'title author coverImage genre averageRating available')
      .sort({ updatedAt: -1 });

    const year = new Date().getFullYear();
    const finished = entries.filter((e) => e.finishedAt && e.finishedAt.getFullYear() === year).length;
    const target = req.user.readingGoal?.year === year ? req.user.readingGoal.target : null;

    res.json({
      entries: entries.filter((e) => e.bookId?.available),
      goal: { year, target, finished }
    });
  } catch (error) {
    console.error('Reading list error:', error);
    res.status(500).json({ message: 'Server error while fetching your reading list' });
  }
});

// @route   PUT /api/reading-list/goal
// @desc    Set how many books I want to finish this year
router.put('/goal', [
  body('target').isInt({ min: 1, max: 1000 }).withMessage('Goal must be between 1 and 1000 books')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const readingGoal = { year: new Date().getFullYear(), target: Number(req.body.target) };
    await User.updateOne({ _id: req.user._id }, { readingGoal });
    res.json({ readingGoal });
  } catch (error) {
    console.error('Reading goal error:', error);
    res.status(500).json({ message: 'Server error while saving your goal' });
  }
});

// @route   PUT /api/reading-list/:bookId
// @desc    Add a book or change its status
router.put('/:bookId', [
  body('status').isIn(['want', 'reading', 'finished']).withMessage('Choose a reading status')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { bookId } = req.params;
    if (!mongoose.isValidObjectId(bookId) || !(await Book.exists({ _id: bookId, available: true }))) {
      return res.status(404).json({ message: 'Book not found' });
    }

    const entry = await ReadingEntry.findOne({ userId: req.user._id, bookId })
      || new ReadingEntry({ userId: req.user._id, bookId });
    entry.status = req.body.status;
    entry.finishedAt = req.body.status === 'finished' ? entry.finishedAt || new Date() : null;
    await entry.save();

    res.json({ entry });
  } catch (error) {
    console.error('Update reading list error:', error);
    res.status(500).json({ message: 'Server error while updating your reading list' });
  }
});

// @route   DELETE /api/reading-list/:bookId
router.delete('/:bookId', async (req, res) => {
  try {
    if (mongoose.isValidObjectId(req.params.bookId)) {
      await ReadingEntry.deleteOne({ userId: req.user._id, bookId: req.params.bookId });
    }
    res.json({ message: 'Removed from your reading list' });
  } catch (error) {
    console.error('Remove from reading list error:', error);
    res.status(500).json({ message: 'Server error while updating your reading list' });
  }
});

module.exports = router;
