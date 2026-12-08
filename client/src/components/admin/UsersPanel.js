import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Alert from '../ui/Alert';
import Spinner from '../ui/Spinner';
import { useAuth } from '../../context/AuthContext';

const UsersPanel = () => {
  const { user: me } = useAuth();
  const [users, setUsers] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    axios
      .get('/api/users')
      .then((res) => setUsers(res.data.users))
      .catch((err) => {
        setError(err.response?.data?.message || 'Could not load users');
        setUsers([]);
      });
  }, []);

  const setActive = async (id, isActive) => {
    setError('');
    try {
      await axios.put(`/api/users/${id}/status`, { isActive });
      setUsers((list) => list.map((u) => (u._id === id ? { ...u, isActive } : u)));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update the account');
    }
  };

  if (!users) return <Spinner />;

  return (
    <div>
      <div className="section-header">
        <h2>Manage Users</h2>
      </div>
      {error && <Alert key={error} type="error" message={error} />}
      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr><th>Username</th><th>Email</th><th>Role</th><th>Reviews</th><th>Status</th><th>Action</th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td>{u.username}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>{u.totalReviews}</td>
                <td>{u.isActive ? 'Active' : 'Deactivated'}</td>
                <td>
                  {u._id !== me._id && (
                    <button className="btn btn-outline" onClick={() => setActive(u._id, !u.isActive)}>
                      {u.isActive ? 'Deactivate' : 'Reactivate'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UsersPanel;
