import axios, { AxiosInstance, AxiosError } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add request interceptor for authorization
    this.client.interceptors.request.use(async (config) => {
      const token = await AsyncStorage.getItem('accessToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Add response interceptor for token refresh
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as any;

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const refreshToken = await AsyncStorage.getItem('refreshToken');
            if (!refreshToken) throw new Error('No refresh token');

            const response = await this.client.post('/auth/refresh', {
              refresh_token: refreshToken,
            });

            const { access_token, refresh_token } = response.data;
            await AsyncStorage.setItem('accessToken', access_token);
            await AsyncStorage.setItem('refreshToken', refresh_token);

            originalRequest.headers.Authorization = `Bearer ${access_token}`;
            return this.client(originalRequest);
          } catch (refreshError) {
            // Refresh failed, user needs to login again
            await this.logout();
            throw refreshError;
          }
        }

        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  signUp(email: string, password: string, firstName?: string, lastName?: string) {
    return this.client.post('/auth/signup', {
      email,
      password,
      password_confirm: password,
      first_name: firstName,
      last_name: lastName,
    });
  }

  signIn(email: string, password: string) {
    return this.client.post('/auth/signin', {
      email,
      password,
    });
  }

  refreshToken(refreshToken: string) {
    return this.client.post('/auth/refresh', {
      refresh_token: refreshToken,
    });
  }

  async logout() {
    await AsyncStorage.multiRemove(['accessToken', 'refreshToken', 'user']);
  }

  // User endpoints
  getCurrentUser() {
    return this.client.get('/users/me');
  }

  updateUser(data: any) {
    return this.client.put('/users/me', data);
  }

  // Couple endpoints
  createCouple(partnerEmail: string, coupleName?: string, firstDate?: string) {
    return this.client.post('/couples', {
      partner_email: partnerEmail,
      couple_name: coupleName,
      first_date: firstDate,
    });
  }

  getCurrentCouple() {
    return this.client.get('/couples');
  }

  // Timeline/Milestone endpoints
  getMilestones() {
    return this.client.get('/timeline/milestones');
  }

  createMilestone(data: any) {
    return this.client.post('/timeline/milestones', data);
  }

  getMilestone(id: string) {
    return this.client.get(`/timeline/milestones/${id}`);
  }

  getTimelineStats() {
    return this.client.get('/timeline/stats');
  }

  // Health check
  healthCheck() {
    return this.client.get('/health');
  }
}

export const apiClient = new ApiClient();

// Axios instances for Redux slices (matching web frontend pattern)
const createAxiosInstance = (baseURL: string) => {
  const instance = axios.create({ baseURL, timeout: 30000, headers: { 'Content-Type': 'application/json' } });
  instance.interceptors.request.use(async (config) => {
    const token = await AsyncStorage.getItem('accessToken');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });
  instance.interceptors.response.use(
    (r) => r,
    async (error: AxiosError) => {
      if (error.response?.status === 401) {
        const url = (error.config as any)?.url || '';
        if (!url.includes('/auth/')) {
          await AsyncStorage.removeItem('accessToken');
        }
      }
      return Promise.reject(error);
    }
  );
  return instance;
};

export const api = createAxiosInstance(API_BASE_URL);
export const apiv2 = createAxiosInstance(API_BASE_URL.replace('/v1', '/v2'));
