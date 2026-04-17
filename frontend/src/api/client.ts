import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  timeout: 60000,
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === 'ECONNABORTED') {
      return Promise.reject(new Error('Request timeout. File may be too large.'));
    }
    if (error.response?.status === 507) {
      return Promise.reject(new Error('Server out of memory. Try a smaller file.'));
    }
    if (error.response?.status === 413) {
      return Promise.reject(new Error(error.response.data?.detail || 'File too large.'));
    }
    if (error.response?.data?.detail) {
      return Promise.reject(new Error(error.response.data.detail));
    }
    return Promise.reject(error);
  }
);

export default apiClient;
