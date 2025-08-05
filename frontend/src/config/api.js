import axios from 'axios';

// Get the base URL from environment variables or default to localhost
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

// Create axios instance with default configuration
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000, // 30 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('❌ API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(`✅ API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('❌ API Response Error:', error.response?.data || error.message);
    
    // Handle common error scenarios
    if (error.response?.status === 404) {
      console.error('🔍 Endpoint not found');
    } else if (error.response?.status >= 500) {
      console.error('🔥 Server error occurred');
    } else if (error.code === 'ECONNABORTED') {
      console.error('⏰ Request timeout');
    } else if (error.code === 'ERR_NETWORK') {
      console.error('🌐 Network error - check backend connection');
    }
    
    return Promise.reject(error);
  }
);

// API service functions
export const apiService = {
  // Health check
  ping: () => api.get('/api/ping'),
  
  // Object detection and risk assessment
  predictObjects: (imageFile) => {
    const formData = new FormData();
    formData.append('file', imageFile);
    
    return api.post('/api/predict', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  
  // Safe zone recommendations
  getSafeZones: (objectType) => {
    return api.post('/api/locator', { object_type: objectType });
  },
  
  // Get all zones information
  getAllZones: () => api.get('/api/zones'),
  
  // Get supported objects
  getSupportedObjects: () => api.get('/api/objects'),
};

// Helper function to check if backend is accessible
export const checkBackendHealth = async () => {
  try {
    const response = await apiService.ping();
    return {
      isHealthy: true,
      message: response.data.message,
      status: response.data.status,
    };
  } catch (error) {
    return {
      isHealthy: false,
      message: 'Backend server is not accessible',
      error: error.message,
    };
  }
};

// Helper function to handle API errors in components
export const handleApiError = (error, fallbackMessage = 'An error occurred') => {
  if (error.response?.data?.detail) {
    return error.response.data.detail;
  } else if (error.response?.data?.message) {
    return error.response.data.message;
  } else if (error.message) {
    return error.message;
  } else {
    return fallbackMessage;
  }
};

export default api;