import axios from 'axios';

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/+$/, '');

export const TOKEN_STORAGE_KEY = 'sms_token';
export const USER_STORAGE_KEY = 'sms_user';

let unauthorizedHandler = null;

export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler;
};

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  // 60s timeout to accommodate Render free-tier cold starts
  timeout: 60000,
});

// Attach JWT token to every outgoing request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle expired or invalid JWT tokens globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || '';
    const isAuthEndpoint =
      requestUrl.includes('/api/auth/login') ||
      requestUrl.includes('/api/auth/register');

    if (status === 401 && !isAuthEndpoint) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
      if (typeof unauthorizedHandler === 'function') {
        unauthorizedHandler('Session expired or invalid. Please log in again.');
      }
    }

    return Promise.reject(error);
  }
);

/**
 * Safely decode a JWT payload without external dependencies.
 */
export const decodeJwtPayload = (token) => {
  try {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
};

export const isTokenExpired = (token) => {
  const payload = decodeJwtPayload(token);
  if (!payload || !payload.exp) return false;
  return Date.now() >= payload.exp * 1000;
};

/**
 * Extract a human-readable error message from an Axios error.
 */
export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (!error) return fallback;

  if (error.response) {
    const data = error.response.data;
    if (typeof data === 'string' && data.trim()) return data;
    if (data?.message) return data.message;
    if (data?.error) return typeof data.error === 'string' ? data.error : fallback;
    if (Array.isArray(data?.errors) && data.errors.length > 0) {
      return data.errors
        .map((e) => (typeof e === 'string' ? e : e.msg || e.message))
        .filter(Boolean)
        .join(', ');
    }
    return `Request failed with status ${error.response.status}`;
  }

  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. The server may be waking up—please try again in a few seconds.';
  }

  if (error.request) {
    return `Cannot connect to the backend server (${API_BASE_URL}). Please verify that the API is running and CORS is configured.`;
  }

  return error.message || fallback;
};

/**
 * Normalize auth responses from common Express/MongoDB backend formats.
 */
export const extractAuthData = (resData) => {
  const payload = resData?.data || resData || {};
  const token = payload.token || payload.accessToken || resData?.token;
  const decoded = decodeJwtPayload(token) || {};

  const rawUser = payload.user || resData?.user || payload;
  const role = (
    rawUser?.role ||
    payload?.role ||
    decoded?.role ||
    'student'
  )
    .toString()
    .toLowerCase();

  const user = {
    id: rawUser?._id || rawUser?.id || decoded?.id || decoded?._id || '',
    name:
      rawUser?.name ||
      rawUser?.fullName ||
      decoded?.name ||
      rawUser?.email?.split('@')[0] ||
      'User',
    email: rawUser?.email || decoded?.email || '',
    role,
  };

  return { token, user };
};

/**
 * Normalize a single student object from MongoDB/Express.
 */
export const normalizeStudent = (student) => {
  if (!student || typeof student !== 'object') return null;
  return {
    _id: student._id || student.id || '',
    name: student.name || student.fullName || '',
    email: student.email || '',
    age: Number(student.age ?? 0),
    marks: Number(student.marks ?? 0),
    city: student.city || '',
    department: student.department || '',
    createdAt: student.createdAt || null,
    updatedAt: student.updatedAt || null,
  };
};

export const extractStudentList = (resData) => {
  let list = [];
  if (Array.isArray(resData)) {
    list = resData;
  } else if (Array.isArray(resData?.students)) {
    list = resData.students;
  } else if (Array.isArray(resData?.data)) {
    list = resData.data;
  } else if (Array.isArray(resData?.data?.students)) {
    list = resData.data.students;
  } else if (Array.isArray(resData?.results)) {
    list = resData.results;
  }
  return list.map(normalizeStudent).filter(Boolean);
};

export const extractStudent = (resData) => {
  const raw = resData?.student || resData?.data?.student || resData?.data || resData;
  return normalizeStudent(raw);
};

export const authAPI = {
  login: async (credentials) => {
    const response = await api.post('/api/auth/login', credentials);
    return response.data;
  },
  register: async (userData) => {
    const response = await api.post('/api/auth/register', userData);
    return response.data;
  },
};

export const studentsAPI = {
  getAll: async (params = {}) => {
    const response = await api.get('/api/students', { params });
    return extractStudentList(response.data);
  },
  getById: async (id) => {
    const response = await api.get(`/api/students/${id}`);
    return extractStudent(response.data);
  },
  create: async (studentData) => {
    const response = await api.post('/api/students', studentData);
    return extractStudent(response.data);
  },
  update: async (id, studentData) => {
    const response = await api.put(`/api/students/${id}`, studentData);
    return extractStudent(response.data);
  },
  remove: async (id) => {
    const response = await api.delete(`/api/students/${id}`);
    return response.data;
  },
};

export default api;
