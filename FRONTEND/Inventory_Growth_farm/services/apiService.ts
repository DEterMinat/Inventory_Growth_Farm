import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = __DEV__ ? 'http://119.59.102.61:30088/api' : 'http://119.59.102.61:30088/api';

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

class ApiService {
  private async getAuthToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem('auth_token');
    } catch (error) {
      console.error('Error getting auth token:', error);
      return null;
    }
  }

  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const token = await this.getAuthToken();
      
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(options.headers as Record<string, string>),
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('API request error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error'
      };
    }
  }

  // Auth endpoints
  async login(username: string, password: string) {
    return this.makeRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  }

  async getProfile() {
    return this.makeRequest('/auth/profile');
  }

  async updateProfile(profileData: any) {
    return this.makeRequest('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }

  // Inventory endpoints
  async getInventoryItems(params: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    status?: string;
    sortBy?: string;
    sortOrder?: string;
  } = {}) {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        queryParams.append(key, value.toString());
      }
    });

    return this.makeRequest(`/inventory?${queryParams.toString()}`);
  }

  async getInventoryItem(id: string) {
    return this.makeRequest(`/inventory/${id}`);
  }

  async createInventoryItem(itemData: any) {
    return this.makeRequest('/inventory', {
      method: 'POST',
      body: JSON.stringify(itemData),
    });
  }

  async updateInventoryItem(id: string, itemData: any) {
    return this.makeRequest(`/inventory/${id}`, {
      method: 'PUT',
      body: JSON.stringify(itemData),
    });
  }

  async adjustInventoryQuantity(id: string, adjustmentData: {
    quantity: number;
    transaction_type: 'in' | 'out';
    note?: string;
  }) {
    return this.makeRequest(`/inventory/${id}/adjust`, {
      method: 'POST',
      body: JSON.stringify(adjustmentData),
    });
  }

  async getLowStockAlerts() {
    return this.makeRequest('/inventory/alerts/low-stock');
  }

  // Orders endpoints
  async getOrders(params: {
    page?: number;
    limit?: number;
    status?: string;
    supplier?: string;
    dateFrom?: string;
    dateTo?: string;
  } = {}) {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        queryParams.append(key, value.toString());
      }
    });

    return this.makeRequest(`/orders?${queryParams.toString()}`);
  }

  async getOrder(id: string) {
    return this.makeRequest(`/orders/${id}`);
  }

  async createOrder(orderData: any) {
    return this.makeRequest('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  }

  async updateOrderStatus(id: string, status: string, note?: string) {
    return this.makeRequest(`/orders/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status, note }),
    });
  }

  // Logs endpoints
  async getInventoryLogs(params: {
    page?: number;
    limit?: number;
    item_id?: string;
    transaction_type?: string;
    dateFrom?: string;
    dateTo?: string;
  } = {}) {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        queryParams.append(key, value.toString());
      }
    });

    return this.makeRequest(`/logs?${queryParams.toString()}`);
  }

  async getItemLogs(itemId: string, params: { page?: number; limit?: number } = {}) {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        queryParams.append(key, value.toString());
      }
    });

    return this.makeRequest(`/logs/item/${itemId}?${queryParams.toString()}`);
  }

  // Reports endpoints
  async getInventoryReport(params: {
    format?: 'json' | 'csv';
    category?: string;
    status?: string;
  } = {}) {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        queryParams.append(key, value.toString());
      }
    });

    return this.makeRequest(`/reports/inventory?${queryParams.toString()}`);
  }

  async getTransactionReport(params: {
    format?: 'json' | 'csv';
    period?: 'week' | 'month' | 'quarter' | 'year';
    dateFrom?: string;
    dateTo?: string;
    transaction_type?: string;
    item_id?: string;
  } = {}) {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        queryParams.append(key, value.toString());
      }
    });

    return this.makeRequest(`/reports/transactions?${queryParams.toString()}`);
  }

  async getOrdersReport(params: {
    format?: 'json' | 'csv';
    period?: 'week' | 'month' | 'quarter' | 'year';
    status?: string;
    supplier?: string;
  } = {}) {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        queryParams.append(key, value.toString());
      }
    });

    return this.makeRequest(`/reports/orders?${queryParams.toString()}`);
  }

  async getDashboardSummary() {
    return this.makeRequest('/reports/dashboard');
  }

  // Helper methods
  async setAuthToken(token: string) {
    try {
      await AsyncStorage.setItem('auth_token', token);
    } catch (error) {
      console.error('Error setting auth token:', error);
    }
  }

  async removeAuthToken() {
    try {
      await AsyncStorage.removeItem('auth_token');
    } catch (error) {
      console.error('Error removing auth token:', error);
    }
  }

  async logout() {
    await this.removeAuthToken();
  }
}

export const apiService = new ApiService();
export default apiService;
