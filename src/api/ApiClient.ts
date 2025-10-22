import axios from 'axios';
import {Configs} from '@/commons/Configs';
import AsyncStorage from '@react-native-community/async-storage';

const instance = axios.create({
  baseURL: Configs.API_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
instance.interceptors.request.use(
  async config => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  },
);

// Handle responses
instance.interceptors.response.use(
  response => {
    return response.data;
  },
  error => {
    if (error.response?.data?.message) {
      return Promise.reject(new Error(error.response.data.message));
    }
    return Promise.reject(error);
  },
);

export const ApiClient = instance;
