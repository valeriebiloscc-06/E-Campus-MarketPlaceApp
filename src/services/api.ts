/**
 * API Service Layer
 * Centralized API calls for the E-Campus-MarketPlace app
 */

const API_BASE_URL = 'http://localhost:3000/api'; // Change to your backend URL

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  rating: number;
  description?: string;
}

interface CartItem extends Product {
  quantity: number;
}

interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  avatar?: string;
}

interface Order {
  id: string;
  items: CartItem[];
  total: number;
  status: string;
  createdAt: string;
}

class ApiService {
  private timeout = 10000;

  private async request<T>(
    endpoint: string,
    method: string = 'GET',
    body?: any
  ): Promise<ApiResponse<T>> {
    try {
      const options: RequestInit = {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
      };

      if (body) {
        options.body = JSON.stringify(body);
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        return {
          success: false,
          error: `HTTP ${response.status}: ${response.statusText}`,
        };
      }

      const data = await response.json();
      return { success: true, data };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Network error',
      };
    }
  }

  // Product endpoints
  async getProducts(): Promise<ApiResponse<Product[]>> {
    return this.request<Product[]>('/products');
  }

  async getProductById(id: string): Promise<ApiResponse<Product>> {
    return this.request<Product>(`/products/${id}`);
  }

  async getCategories(): Promise<ApiResponse<any[]>> {
    return this.request<any[]>('/categories');
  }

  async getProductsByCategory(categoryId: string): Promise<ApiResponse<Product[]>> {
    return this.request<Product[]>(`/categories/${categoryId}/products`);
  }

  // Cart endpoints
  async getCart(): Promise<ApiResponse<CartItem[]>> {
    return this.request<CartItem[]>('/cart');
  }

  async addToCart(productId: string, quantity: number): Promise<ApiResponse<CartItem[]>> {
    return this.request<CartItem[]>('/cart', 'POST', { productId, quantity });
  }

  async updateCartItem(productId: string, quantity: number): Promise<ApiResponse<CartItem[]>> {
    return this.request<CartItem[]>(`/cart/${productId}`, 'PUT', { quantity });
  }

  async removeFromCart(productId: string): Promise<ApiResponse<CartItem[]>> {
    return this.request<CartItem[]>(`/cart/${productId}`, 'DELETE');
  }

  async clearCart(): Promise<ApiResponse<void>> {
    return this.request<void>('/cart', 'DELETE');
  }

  // Profile endpoints
  async getProfile(): Promise<ApiResponse<UserProfile>> {
    return this.request<UserProfile>('/profile');
  }

  async updateProfile(data: Partial<UserProfile>): Promise<ApiResponse<UserProfile>> {
    return this.request<UserProfile>('/profile', 'PUT', data);
  }

  // Order endpoints
  async getOrders(): Promise<ApiResponse<Order[]>> {
    return this.request<Order[]>('/orders');
  }

  async createOrder(items: CartItem[], total: number): Promise<ApiResponse<Order>> {
    return this.request<Order>('/orders', 'POST', { items, total });
  }

  async getOrderById(orderId: string): Promise<ApiResponse<Order>> {
    return this.request<Order>(`/orders/${orderId}`);
  }

  // Search endpoint
  async searchProducts(query: string): Promise<ApiResponse<Product[]>> {
    return this.request<Product[]>(`/search?q=${encodeURIComponent(query)}`);
  }
}

export const apiService = new ApiService();
