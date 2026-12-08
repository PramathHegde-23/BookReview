import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FaUser, FaEnvelope, FaLock, FaEye, FaEyeSlash, FaBook, FaBookmark } from 'react-icons/fa';
import Container from '../components/layout/Container';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';
import ReviewList from '../components/reviews/ReviewList';
import ReadingList from '../components/books/ReadingList';
import { useAuth } from '../context/AuthContext';
import { useGenres } from '../context/BookContext';

const TABS = [
  ['profile', 'Profile', FaUser],
  ['reading', 'Reading List', FaBookmark],
  ['reviews', 'My Reviews', FaBook],
  ['security', 'Security', FaLock]
];

const ProfilePage = () => {
  const { user, updateProfile, updatePassword } = useAuth();
  const genres = useGenres('all');
  const [searchParams, setSearchParams] = useSearchParams();
  const requested = searchParams.get('tab');
  const activeTab = TABS.some(([key]) => key === requested) ? requested : 'profile';

  // Profile form state
  const [profileData, setProfileData] = useState({
    firstName: user.firstName || '',
    lastName: user.lastName || '',
    bio: user.bio || '',
    favoriteGenres: user.favoriteGenres || []
  });

  // Password form state
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // UI state
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [profileError, setProfileError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Clear messages when changing tabs
  useEffect(() => {
    setProfileError('');
    setPasswordError('');
    setProfileSuccess('');
    setPasswordSuccess('');
  }, [activeTab]);

  const toggleGenre = (genre) => {
    const chosen = profileData.favoriteGenres;
    setProfileData({
      ...profileData,
      favoriteGenres: chosen.includes(genre) ? chosen.filter((g) => g !== genre) : [...chosen, genre]
    });
    setProfileSuccess('');
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileData({
      ...profileData,
      [name]: value
    });

    // Clear success/error messages when user types
    setProfileSuccess('');
    setProfileError('');
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData({
      ...passwordData,
      [name]: value
    });

    // Clear success/error messages when user types
    setPasswordSuccess('');
    setPasswordError('');
  };

  const togglePasswordVisibility = (field) => {
    switch (field) {
      case 'current':
        setShowCurrentPassword(!showCurrentPassword);
        break;
      case 'new':
        setShowNewPassword(!showNewPassword);
        break;
      case 'confirm':
        setShowConfirmPassword(!showConfirmPassword);
        break;
      default:
        break;
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();

    // Clear previous messages
    setProfileSuccess('');
    setProfileError('');

    setProfileLoading(true);

    try {
      await updateProfile(profileData);
      setProfileSuccess('Profile updated successfully!');
    } catch (err) {
      setProfileError(err.response?.data?.message || 'Failed to update profile. Please try again.');
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    // Clear previous messages
    setPasswordSuccess('');
    setPasswordError('');

    // Validate form
    if (!passwordData.currentPassword) {
      setPasswordError('Current password is required');
      return;
    }

    if (!passwordData.newPassword) {
      setPasswordError('New password is required');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters');
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError('Passwords do not match');
      return;
    }

    setPasswordLoading(true);

    try {
      await updatePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });

      // Clear password fields after successful update
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });

      setPasswordSuccess('Password updated successfully!');
    } catch (err) {
      setPasswordError(err.response?.data?.message || 'Failed to update password. Please try again.');
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <Container>
      <div className="profile-page">
        <h1 className="page-title">My Profile</h1>

        <div className="profile-tabs">
          {TABS.map(([key, label, Icon]) => (
            <button
              key={key}
              className={`tab-button ${activeTab === key ? 'active' : ''}`}
              onClick={() => setSearchParams({ tab: key })}
            >
              <Icon /> {label}
            </button>
          ))}
        </div>

        <div className="profile-content">
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="profile-section">
              {profileError && <Alert type="error" message={profileError} />}
              {profileSuccess && <Alert type="success" message={profileSuccess} />}

              <form onSubmit={handleProfileSubmit} className="profile-form">
                {[['firstName', 'First Name'], ['lastName', 'Last Name']].map(([name, label]) => (
                  <div className="form-group" key={name}>
                    <label htmlFor={name}>
                      <FaUser className="input-icon" />
                      {label}
                    </label>
                    <input id={name} name={name} className="form-control" maxLength={50} value={profileData[name]} onChange={handleProfileChange} />
                  </div>
                ))}

                <div className="form-group">
                  <label htmlFor="email">
                    <FaEnvelope className="input-icon" />
                    Email
                  </label>
                  <input type="email" id="email" value={user.email} className="form-control" disabled />
                  <small className="form-text">Email cannot be changed here</small>
                </div>

                <div className="form-group">
                  <label htmlFor="bio">Bio</label>
                  <textarea
                    id="bio"
                    name="bio"
                    value={profileData.bio}
                    onChange={handleProfileChange}
                    className="form-control"
                    rows="4"
                    maxLength={500}
                    placeholder="Tell us about yourself and your reading preferences"
                  ></textarea>
                </div>

                <fieldset className="genre-picker">
                  <legend>Favorite genres (used for recommendations)</legend>
                  {genres.map((genre) => (
                    <label key={genre}>
                      <input type="checkbox" checked={profileData.favoriteGenres.includes(genre)} onChange={() => toggleGenre(genre)} /> {genre}
                    </label>
                  ))}
                </fieldset>

                <Button type="submit" disabled={profileLoading}>
                  {profileLoading ? 'Saving...' : 'Save Changes'}
                </Button>
              </form>
            </div>
          )}

          {activeTab === 'reading' && <ReadingList />}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <div className="security-section">
              {passwordError && <Alert type="error" message={passwordError} />}
              {passwordSuccess && <Alert type="success" message={passwordSuccess} />}

              <form onSubmit={handlePasswordSubmit} className="password-form">
                <div className="form-group">
                  <label htmlFor="currentPassword">
                    <FaLock className="input-icon" />
                    Current Password
                  </label>
                  <div className="password-input-wrapper">
                    <input
                      type={showCurrentPassword ? 'text' : 'password'}
                      id="currentPassword"
                      name="currentPassword"
                      value={passwordData.currentPassword}
                      onChange={handlePasswordChange}
                      className="form-control"
                      required
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => togglePasswordVisibility('current')}
                      aria-label={showCurrentPassword ? 'Hide password' : 'Show password'}
                    >
                      {showCurrentPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="newPassword">
                    <FaLock className="input-icon" />
                    New Password
                  </label>
                  <div className="password-input-wrapper">
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      id="newPassword"
                      name="newPassword"
                      value={passwordData.newPassword}
                      onChange={handlePasswordChange}
                      className="form-control"
                      required
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => togglePasswordVisibility('new')}
                      aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                    >
                      {showNewPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                  <small className="form-text">Password must be at least 6 characters</small>
                </div>

                <div className="form-group">
                  <label htmlFor="confirmPassword">
                    <FaLock className="input-icon" />
                    Confirm New Password
                  </label>
                  <div className="password-input-wrapper">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      id="confirmPassword"
                      name="confirmPassword"
                      value={passwordData.confirmPassword}
                      onChange={handlePasswordChange}
                      className="form-control"
                      required
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => togglePasswordVisibility('confirm')}
                      aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                    >
                      {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </div>

                <Button type="submit" disabled={passwordLoading}>
                  {passwordLoading ? 'Updating...' : 'Update Password'}
                </Button>
              </form>
            </div>
          )}

          {/* Reviews Tab */}
          {activeTab === 'reviews' && (
            <div className="reviews-section">
              <div className="section-header">
                <h2>My Reviews</h2>
              </div>
              <ReviewList userId={user._id} />
            </div>
          )}
        </div>
      </div>
    </Container>
  );
};

export default ProfilePage;
