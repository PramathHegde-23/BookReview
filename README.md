# Book Review Platform

A full-stack book review platform built with React frontend and Node.js backend, allowing users to browse books, read and write reviews, and rate books.

## Features

### Frontend (React)
- Responsive UI with modern design
- Home page with featured books
- Book listing with search and filter functionality
- Individual book pages with details and reviews
- User profile management
- Review submission and rating system, with spoiler hiding, helpful votes and reporting
- Reading list (want to read, reading, finished) and a yearly reading goal
- Book recommendations based on favorite genres and ratings
- Admin dashboard for books, reported reviews and users
- Add books by looking up their ISBN (Open Library)
- Password reset
- State management with React Context
- React Router for navigation
- Error handling and loading states

### Backend (Node.js + Express)
- RESTful API design
- User authentication and authorization
- Book and review management
- Data validation and error handling
- MongoDB integration
- Admin functionality for book management

## Tech Stack

- **Frontend**: React, React Router, React Context, Axios, CSS3
- **Backend**: Node.js, Express.js, MongoDB, Mongoose, bcryptjs, jsonwebtoken
- **Database**: MongoDB
- **Development**: Nodemon, Concurrently

## Project Structure

```
book-review-platform/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── services/
│   │   └── styles/
│   └── package.json
├── server/                 # Node.js backend
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── config/
│   └── package.json
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd book-review-platform
   ```

2. **Install backend dependencies**
   ```bash
   cd server
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../client
   npm install
   ```

4. **Environment Setup**
   Create a `.env` file in the server directory:
   ```
   MONGODB_URI=mongodb://localhost:27017/bookreview
   JWT_SECRET=your_jwt_secret_key
   PORT=5000
   ```

5. **Start the application**
   
   **Option 1: Run both frontend and backend separately**
   ```bash
   # Terminal 1 - Backend
   cd server
   npm run dev
   
   # Terminal 2 - Frontend
   cd client
   npm start
   ```
   
   **Option 2: Run both concurrently (from root directory)**
   ```bash
   npm install
   npm run dev
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## API Endpoints

### Books
- `GET /api/books` - Get all books (with pagination)
- `GET /api/books/:id` - Get specific book
- `POST /api/books` - Add new book (admin only)
- `PUT /api/books/:id` - Update book (admin only)
- `DELETE /api/books/:id` - Delete book (admin only)

### Reviews
- `GET /api/reviews?bookId=...` - Get reviews for a book
- `POST /api/reviews` - Submit new review
- `PUT /api/reviews/:id` - Update review
- `DELETE /api/reviews/:id` - Delete review

### Users
- `POST /api/users/register` - User registration
- `POST /api/users/login` - User login
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/:id` - Update user profile

### Added endpoints
- `GET /api/books/recommendations` - Suggestions for the signed-in user
- `GET /api/books/lookup/:isbn` - Fetch details from Open Library (admin only)
- `GET /api/reading-list`, `PUT|DELETE /api/reading-list/:bookId`, `PUT /api/reading-list/goal`
- `GET /api/reviews/moderation`, `PUT /api/reviews/:id/moderate` (admin only)
- `POST /api/users/forgot-password`, `POST /api/users/reset-password`
- `GET /api/users`, `PUT /api/users/:id/status` (admin only)

No email service is configured: unless `NODE_ENV=production`, the password reset link is printed in the server terminal.

## Sample Data

`cd server && npm run seed` **deletes all users, books, reviews and reading lists**, then adds sample data. Sample logins: `admin` / `Admin123` and `reader` / `User123`. Change or remove these before putting the app online.

## Database Schema

### User Model
```javascript
{
  _id: ObjectId,
  username: String,
  email: String,
  password: String (hashed),
  role: String (user/admin),
  createdAt: Date,
  updatedAt: Date
}
```

### Book Model
```javascript
{
  _id: ObjectId,
  title: String,
  author: String,
  description: String,
  genre: String,
  publishedDate: Date,
  isbn: String,
  coverImage: String,
  averageRating: Number,
  totalReviews: Number,
  createdAt: Date,
  updatedAt: Date
}
```

### Review Model
```javascript
{
  _id: ObjectId,
  bookId: ObjectId,
  userId: ObjectId,
  rating: Number (1-5),
  comment: String,
  createdAt: Date,
  updatedAt: Date
}
```

## Features Implementation

### Authentication
- JWT-based authentication
- Protected routes for authenticated users
- Role-based access control for admin features

### Search and Filter
- Search books by title, author, or genre
- Filter by genre, rating, and publication date
- Pagination for large datasets

### Review System
- Star rating system (1-5 stars)
- Text reviews with validation
- Average rating calculation
- User can edit/delete their own reviews

### Error Handling
- Comprehensive error handling on both frontend and backend
- User-friendly error messages
- Loading states for better UX

## Development Notes

- The application uses MongoDB for data persistence
- JWT tokens are used for authentication
- React Context is used for state management
- Responsive design implemented with CSS Grid and Flexbox
- Input validation on both client and server sides
- Error boundaries implemented for React components

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License.