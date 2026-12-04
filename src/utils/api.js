function getDefaultApiBaseUrl() {
  if (typeof window !== 'undefined' && window.location?.hostname) {
    return `http://${window.location.hostname}:5000/api`;
  }
  return 'http://localhost:5000/api';
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || getDefaultApiBaseUrl();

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

export function loginUser({ email, password }) {
  return requestJson('/auth/login', {
    method: 'POST',
    body: { email, password },
  });
}

export function fetchUserProfile() {
  return requestJson('/auth/profile', {
    method: 'GET',
  });
}

export function logoutUser() {
  return requestJson('/auth/logout', {
    method: 'POST',
  });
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
