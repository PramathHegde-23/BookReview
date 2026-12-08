import React, { createContext, useContext } from 'react';
import axios from 'axios';

const ReviewContext = createContext();

const data = (request) => request.then((res) => res.data);

// Review lists keep their own page and filter state; this holds the shared API calls
const api = {
  getBookReviews: (bookId, params) => data(axios.get('/api/reviews', { params: { bookId, ...params } })),
  getUserReviews: (userId, params) => data(axios.get(`/api/reviews/user/${userId}`, { params })),
  addReview: (review) => data(axios.post('/api/reviews', review)),
  updateReview: (id, review) => data(axios.put(`/api/reviews/${id}`, review)),
  deleteReview: (id) => data(axios.delete(`/api/reviews/${id}`)),
  voteReview: (id, helpful) => data(axios.post(`/api/reviews/${id}/${helpful ? 'helpful' : 'unhelpful'}`)),
  reportReview: (id, reason) => data(axios.post(`/api/reviews/${id}/report`, { reason }))
};

export const ReviewProvider = ({ children }) => (
  <ReviewContext.Provider value={api}>{children}</ReviewContext.Provider>
);

export const useReviews = () => {
  const context = useContext(ReviewContext);
  if (!context) {
    throw new Error('useReviews must be used within a ReviewProvider');
  }
  return context;
};
