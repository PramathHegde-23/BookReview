import axios from 'axios';

axios.defaults.baseURL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

export const setAuthToken = (token) => {
  if (token) {
    axios.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete axios.defaults.headers.common.Authorization;
  }
};

// Set before any page makes its first request
setAuthToken(localStorage.getItem('token'));

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    // Validation failures arrive as a list; give every caller one readable message
    const data = error.response?.data;
    if (data?.errors && !data.message) {
      data.message = data.errors.map((e) => e.msg).join('. ');
    }
    return Promise.reject(error);
  }
);

export default axios;
