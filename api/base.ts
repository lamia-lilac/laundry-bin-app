import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';

const BASE_URL = 'https://laundrybin.lilacinfotech.com/api'; // Live Laravel URL

let authToken: string | null = null;

// Auto-initialize token from storage on startup
AsyncStorage.getItem('auth_token').then(token => {
    if (token) authToken = token;
});

export const setAuthToken = async (token: string | null) => {
    authToken = token;
    if (token) {
        await AsyncStorage.setItem('auth_token', token);
    } else {
        await AsyncStorage.removeItem('auth_token');
    }
};

export const getAuthToken = () => authToken;

export const fetchApi = async (endpoint: string, options: any = {}) => {
    const url = `${BASE_URL}${endpoint}`;
    const headers = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...options.headers,
    } as any;

    if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
    }

    const response = await fetch(url, {
        ...options,
        headers,
    });

    const data = await response.json();

    if (!response.ok) {
        if (!options.silent) {
            Toast.show({
                type: 'error',
                text1: 'API Error',
                text2: data.message || 'Something went wrong',
            });
        }
        throw new Error(data.message || 'Something went wrong');
    }

    return data;
};

// For form-encoded POST requests (most reliable in React Native)
export const fetchUrlEncoded = async (endpoint: string, fields: Record<string, string>, options: any = {}) => {
    const url = `${BASE_URL}${endpoint}`;
    const body = Object.keys(fields)
        .map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(fields[key])}`)
        .join('&');

    const headers = {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Accept': 'application/json',
        ...options.headers,
    } as any;

    if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
    }

    const response = await fetch(url, {
        method: 'POST',
        headers,
        body,
    });

    const data = await response.json();

    if (!response.ok) {
        if (!options.silent) {
            Toast.show({
                type: 'error',
                text1: 'API Error',
                text2: data.message || 'Something went wrong',
            });
        }
        throw new Error(data.message || 'Something went wrong');
    }

    return data;
};

// For multipart/form-data (image uploads)
export const uploadFile = async (endpoint: string, formData: FormData, options: any = {}) => {
    const url = `${BASE_URL}${endpoint}`;
    const headers = {
        'Accept': 'application/json',
        ...options.headers,
    } as any;

    if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
    }

    const response = await fetch(url, {
        method: 'POST',
        headers,
        body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
        if (!options.silent) {
            Toast.show({
                type: 'error',
                text1: 'Upload Error',
                text2: data.message || 'Failed to upload file',
            });
        }
        throw new Error(data.message || 'Failed to upload file');
    }

    return data;
};

// Mock data generator for now
export const mockFetch = async (data: any, delay = 500) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(data);
        }, delay);
    });
};
