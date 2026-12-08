import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import Container from '../../components/layout/Container';
import BookForm from '../../components/admin/BookForm';
import Spinner from '../../components/ui/Spinner';
import Alert from '../../components/ui/Alert';

const EditBookPage = () => {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    axios
      .get(`/api/books/${id}`)
      .then((res) => setBook(res.data.book))
      .catch((err) => setError(err.response?.data?.message || 'Could not load this book'));
  }, [id]);

  return (
    <Container>
      <div className="admin-page edit-book-page">
        <h1 className="page-title">Edit Book</h1>
        {error && <Alert type="error" message={error} autoClose={false} />}
        {book ? <BookForm book={book} /> : !error && <Spinner />}
      </div>
    </Container>
  );
};

export default EditBookPage;
