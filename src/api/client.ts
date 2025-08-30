// API client for frontend-backend communication
const API_BASE = process.env.NODE_ENV === 'production' 
  ? '/api' 
  : 'http://localhost:3001/api';

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

class ApiClient {
  private async request<T>(endpoint: string, options?: RequestInit): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${API_BASE}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
        ...options,
      });

      if (!response.ok) {
        // Try to extract server error body for better debugging
        let serverMessage = '';
        try {
          const errorBody = await response.json();
          serverMessage = errorBody?.error || errorBody?.message || '';
        } catch {
          try {
            serverMessage = await response.text();
          } catch {}
        }
        throw new Error(`HTTP error! status: ${response.status}${serverMessage ? ` - ${serverMessage}` : ''}`);
      }

      const data = await response.json();
      return { success: true, data };
    } catch (error) {
      console.error(`API Error [${endpoint}]:`, error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  // Generic CRUD methods
  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint);
  }

  async post<T>(endpoint: string, data: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async put<T>(endpoint: string, data: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'DELETE',
    });
  }

  // Specific endpoints
  guests = {
    getAll: () => this.get('/guests'),
    getById: (id: string) => this.get(`/guests/${id}`),
    create: (data: any) => this.post('/guests', data),
    update: (id: string, data: any) => this.put(`/guests/${id}`, data),
    delete: (id: string) => this.delete(`/guests/${id}`),
  };

  trips = {
    getAll: () => this.get('/trips'),
    getById: (id: string) => this.get(`/trips/${id}`),
    create: (data: any) => this.post('/trips', data),
    update: (id: string, data: any) => this.put(`/trips/${id}`, data),
    delete: (id: string) => this.delete(`/trips/${id}`),
  };

  drivers = {
    getAll: () => this.get('/drivers'),
    getAvailable: () => this.get('/drivers?available=true'),
    getById: (id: string) => this.get(`/drivers/${id}`),
    search: (query: string) => this.get(`/drivers/search?q=${encodeURIComponent(query)}`),
    create: (data: any) => this.post('/drivers', data),
    update: (id: string, data: any) => this.put(`/drivers/${id}`, data),
    delete: (id: string) => this.delete(`/drivers/${id}`),
  };

  vehicles = {
    getCars: () => this.get('/vehicles/cars'),
    getAvailableCars: () => this.get('/vehicles/cars?available=true'),
    createCar: (data: any) => this.post('/vehicles/cars', data),
    updateCar: (id: string, data: any) => this.put(`/vehicles/cars/${id}`, data),
    deleteCar: (id: string) => this.delete(`/vehicles/cars/${id}`),
  };

  pickups = {
    getAll: () => this.get('/pickups'),
    getById: (id: string) => this.get(`/pickups/${id}`),
    create: (data: any) => this.post('/pickups', data),
    update: (id: string, data: any) => this.put(`/pickups/${id}`, data),
    delete: (id: string) => this.delete(`/pickups/${id}`),
  };

  bookings = {
    getAll: () => this.get('/bookings'),
    getById: (id: string) => this.get(`/bookings/${id}`),
    create: (data: any) => this.post('/bookings', data),
    update: (id: string, data: any) => this.put(`/bookings/${id}`, data),
    delete: (id: string) => this.delete(`/bookings/${id}`),
  };

  notifications = {
    getAll: () => this.get('/notifications'),
    getByDriver: (driverId: string) => this.get(`/notifications?driverId=${driverId}`),
    create: (data: any) => this.post('/notifications', data),
    markAsRead: (id: string) => this.put(`/notifications/${id}`, { status: 'read' }),
  };
}

export const apiClient = new ApiClient();
export default apiClient;