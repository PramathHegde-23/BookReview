import React from 'react';
import Container from '../../components/layout/Container';
import BookForm from '../../components/admin/BookForm';

const AddBookPage = () => {
  return (
    <Container>
      <div className="admin-page add-book-page">
        <h1 className="page-title">Add New Book</h1>
        <BookForm />
      </div>
    </Container>
  );
};

export default AddBookPage;