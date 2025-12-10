import { getApiBaseUrl } from '@/config/api';
import { Product, AuthResponse, ApiResponse } from '@/types/product';

const TOKEN_KEY = 'pos_auth_token';

class ApiService {
  private getHeaders(): HeadersInit {
    const token = localStorage.getItem(TOKEN_KEY);
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    if (response.status === 401) {
      // Token expired or invalid
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem('pos_user');
      window.location.href = '/login';
      throw new Error('Session expired. Please login again.');
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'An error occurred' }));
      throw new Error(error.message || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  async login(username: string, password: string): Promise<AuthResponse> {
    const response = await fetch(`${getApiBaseUrl()}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    return this.handleResponse<AuthResponse>(response);
  }

  async getProductByBarcode(barcode: string): Promise<ApiResponse<Product>> {
    const response = await fetch(`${getApiBaseUrl()}/productos/barcode/${barcode}`, {
      headers: this.getHeaders(),
    });
    return this.handleResponse<ApiResponse<Product>>(response);
  }

  async searchProducts(query: string): Promise<ApiResponse<Product[]>> {
    const response = await fetch(`${getApiBaseUrl()}/productos?search=${encodeURIComponent(query)}`, {
      headers: this.getHeaders(),
    });
    return this.handleResponse<ApiResponse<Product[]>>(response);
  }

  async getAllProducts(): Promise<ApiResponse<Product[]>> {
    const response = await fetch(`${getApiBaseUrl()}/productos`, {
      headers: this.getHeaders(),
    });
    return this.handleResponse<ApiResponse<Product[]>>(response);
  }

  async identifyProduct(base64Image: string): Promise<ApiResponse<{ identification: { productName: string, brand: string, searchQuery: string }, searchQuery: string }>> {
    const response = await fetch(`${getApiBaseUrl()}/productos/identificar`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ imageBase64: base64Image })
    });
    return this.handleResponse(response);
  }
}

export const apiService = new ApiService();
