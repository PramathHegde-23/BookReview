import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Container from '../components/layout/Container';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('/api/users/forgot-password', { email });
      setMessage({ type: 'success', text: res.data.message });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Request failed' });
    }
  };

  return (
    <Container>
      <div className="auth-page">
        <div className="auth-card">
          <h1>Forgot Password</h1>
          <p className="auth-subtitle">Enter your account email to get a reset link.</p>
          {message && <Alert type={message.type} message={message.text} autoClose={false} />}
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input type="email" id="email" className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <Button type="submit" fullWidth>Send reset link</Button>
          </form>
          <div className="auth-footer">
            <Link to="/login" className="auth-link">Back to sign in</Link>
          </div>
        </div>
      </div>
    </Container>
  );
};

export default ForgotPasswordPage;
