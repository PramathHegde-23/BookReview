const mongoose = require('mongoose');

// One entry per user per book on their reading list
const readingEntrySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  bookId: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  status: { type: String, enum: ['want', 'reading', 'finished'], required: true },
  finishedAt: { type: Date, default: null }
}, { timestamps: true });

readingEntrySchema.index({ userId: 1, bookId: 1 }, { unique: true });

module.exports = mongoose.model('ReadingEntry', readingEntrySchema);
