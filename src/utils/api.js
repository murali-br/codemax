function getDefaultApiBaseUrl() {
  if (typeof window !== 'undefined' && window.location?.hostname) {
    const { hostname } = window.location;
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return `http://${hostname}:5000/api`;
    }
    return '/api';
  }
  return 'http://localhost:5000/api';
}

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || getDefaultApiBaseUrl()
).replace(/\/+$/, '');

const FALLBACK_TOKEN_KEY = 'inkline_cross_origin_token';

function getFallbackToken() {
  try {
    return sessionStorage.getItem(FALLBACK_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

function setFallbackToken(token) {
  try {
    if (token) {
      sessionStorage.setItem(FALLBACK_TOKEN_KEY, token);
    } else {
      sessionStorage.removeItem(FALLBACK_TOKEN_KEY);
    }
  } catch {
    // Ignore restricted storage errors
  }
}

function getCookieValue(name) {
  if (typeof document === 'undefined' || !document.cookie) {
    return '';
  }
  const cookies = document.cookie.split(';');
  for (const cookie of cookies) {
    const [rawKey, ...rawValueParts] = cookie.trim().split('=');
    if (rawKey === name) {
      return decodeURIComponent(rawValueParts.join('='));
    }
  }
  return '';
}

async function requestJson(endpoint, { method = 'GET', body } = {}) {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (method !== 'GET' && method !== 'HEAD') {
    const csrfToken = getCookieValue('inkline_csrf');
    if (csrfToken) {
      headers['X-CSRF-Token'] = csrfToken;
    }
  }

  // Only send Bearer fallback if third-party cookies were blocked by the browser
  const fallbackToken = getFallbackToken();
  if (fallbackToken && !getCookieValue('inkline_csrf')) {
    headers.Authorization = `Bearer ${fallbackToken}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers,
      credentials: 'include',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    const networkError = new Error(
      'Unable to connect to the backend server. Please make sure it is running.'
    );
    networkError.status = 0;
    networkError.errors = {};
    throw networkError;
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    if (response.status === 401) {
      setFallbackToken('');
    }
    const apiError = new Error(
      data?.message || `Request failed with status ${response.status}.`
    );
    apiError.status = response.status;
    apiError.errors = data?.errors || {};
    throw apiError;
  }

  return data;
}

export function registerUser({ fullName, email, password, confirmPassword }) {
  return requestJson('/auth/register', {
    method: 'POST',
    body: { fullName, email, password, confirmPassword },
  });
}

export async function loginUser({ email, password }) {
  const data = await requestJson('/auth/login', {
    method: 'POST',
    body: { email, password },
  });

  // If browser blocked cross-origin cookies, retain token in sessionStorage as Bearer fallback
  if (!getCookieValue('inkline_csrf') && data?.data?.token) {
    setFallbackToken(data.data.token);
  } else {
    setFallbackToken('');
  }

  return data;
}

export function fetchUserProfile() {
  return requestJson('/auth/profile', {
    method: 'GET',
  });
}

export async function logoutUser() {
  try {
    return await requestJson('/auth/logout', {
      method: 'POST',
    });
  } finally {
    setFallbackToken('');
  }
}

export function fetchAllBlogs() {
  return requestJson('/blogs', {
    method: 'GET',
  });
}

export function fetchMyBlogs() {
  return requestJson('/blogs/my-blogs', {
    method: 'GET',
  });
}

export function fetchBlogById(id) {
  return requestJson(`/blogs/${encodeURIComponent(id)}`, {
    method: 'GET',
  });
}

export function createBlogPost({ title, content }) {
  return requestJson('/blogs', {
    method: 'POST',
    body: { title, content },
  });
}

export function updateBlogPost(id, { title, content }) {
  return requestJson(`/blogs/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: { title, content },
  });
}

export function deleteBlogPost(id) {
  return requestJson(`/blogs/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
