import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import Container from '../components/layout/Container';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';

const ResetPasswordPage = () => {
  const { token } = useParams();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirm) return setError('Passwords do not match');
    setError('');
    try {
      await axios.post('/api/users/reset-password', { token, newPassword: password });
      setDone(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reset your password');
    }
  };

  return (
    <Container>
      <div className="auth-page">
        <div className="auth-card">
          <h1>Reset Password</h1>
          {error && <Alert key={error} type="error" message={error} />}
          {done ? (
            <Alert type="success" message="Password reset. You can now sign in." autoClose={false} />
          ) : (
            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label htmlFor="password">New password</label>
                <input type="password" id="password" className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} required />
                <small className="form-text">At least 6 characters, with a letter and a number</small>
              </div>
              <div className="form-group">
                <label htmlFor="confirm">Confirm new password</label>
                <input type="password" id="confirm" className="form-control" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
              </div>
              <Button type="submit" fullWidth>Reset password</Button>
            </form>
          )}
          <div className="auth-footer">
            <Link to="/login" className="auth-link">Back to sign in</Link>
          </div>
        </div>
      </div>
    </Container>
  );
};

export default ResetPasswordPage;
