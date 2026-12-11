import axios from 'axios';

export const TOKEN_KEY = 'swiftroute_token';
export const USER_KEY = 'swiftroute_user';

const api = axios.create({
  baseURL: '/api',
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      window.dispatchEvent(new Event('swiftroute:unauthorized'));
    }
    return Promise.reject(error);
  }
);

export function getErrorMessage(error) {
  const data = error?.response?.data;
  if (data?.errors && typeof data.errors === 'object') {
    const firstField = Object.values(data.errors).find((value) => value?.length);
    if (firstField?.[0]) return firstField[0];
  }
  return (
    data?.message ||
    error?.message ||
    'Something went wrong. Please check your connection and try again.'
  );
}

export default api;
