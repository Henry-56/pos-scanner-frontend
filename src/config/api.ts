// API Configuration
// Update this to your backend URL
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://10.126.240.21:3000/api';

export const setApiBaseUrl = (url: string) => {
  localStorage.setItem('pos_api_url', url);
  window.location.reload();
};

export const getApiBaseUrl = () => {
  return API_BASE_URL;
};
