// In dev the Vite proxy at /api forwards to the backend (see vite.config.js),
// because the backend's CORS allowlist only covers the deployed Vercel domain.
const API_URL = import.meta.env.DEV
  ? '/api'
  : 'https://driveguard-backend-production-0faaafc1.up.railway.app';

async function apiRequest(endpoint) {
  const token = localStorage.getItem('token');

  if (!token) {
    throw new Error('You are not logged in. Please sign in again.');
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.error?.message || data.detail || `Request failed with status ${response.status}`
    );
  }
  return data;
}

export async function getTrips() {
  return apiRequest('/trips');
}

export async function getTripEvents(tripId) {
  return apiRequest(`/trips/${tripId}/events`);
}
// GET /drivers?search=&view= returns { drivers: [...], total }.
// view is all | high_risk | on_road; anything else falls back to all on the server.
export async function getDrivers({ search = '', view = 'all' } = {}) {
  const params = new URLSearchParams({ search, view });
  return apiRequest(`/drivers?${params.toString()}`);
}

export async function getOverview() {
  return apiRequest('/dashboard/overview');
}
export async function getMe() {
  return apiRequest('/me');
}
export async function forgotPassword(email) {
  const response = await fetch(`${API_URL}/auth/forgot-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || `Request failed with status ${response.status}`
    );
  }

  return data;
}