// The backend URL lives in .env.development (/api, proxied by Vite) and
// .env.production (the Railway URL), so it is defined in one place only.
const API_URL = import.meta.env.VITE_API_URL;

// Every request goes through here: one place that knows the base URL, the
// X-Client header, the server's { error: { code, message, field } } shape,
// and what to do when the token has expired.
async function request(endpoint, { method = 'GET', body, auth = true } = {}) {
  const headers = {
    'Content-Type': 'application/json',
    'X-Client': 'dashboard',
  };

  if (auth) {
    const token = localStorage.getItem('token');

    if (!token) {
      throw new Error('You are not logged in. Please sign in again.');
    }

    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && auth) {
      clearSession();

      if (window.location.pathname !== '/login') {
        window.location.assign('/login');
      }
    }

    const error = new Error(
      data.error?.message || data.detail || `Request failed with status ${response.status}`
    );
    error.code = data.error?.code;
    error.status = response.status;
    throw error;
  }

  return data;
}

export function clearSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

// A1 Sign in. The server needs X-Client: dashboard (added by request()).
export function login(email, password) {
  return request('/auth/login', { method: 'POST', body: { email, password }, auth: false });
}

export function forgotPassword(email) {
  return request('/auth/forgot-password', { method: 'POST', body: { email }, auth: false });
}

// A1.5 Set new password: the token comes from the link in the email.
export function resetPassword(token, newPassword) {
  return request('/auth/reset-password', {
    method: 'POST',
    body: { token, newPassword },
    auth: false,
  });
}

export function getTrips() {
  return request('/trips');
}

export function getTrip(tripId) {
  return request(`/trips/${tripId}`);
}

export function getTripEvents(tripId) {
  return request(`/trips/${tripId}/events`);
}

// GET /drivers?search=&view= returns { drivers: [...], total }.
// view is all | high_risk | on_road; anything else falls back to all on the server.
export function getDrivers({ search = '', view = 'all' } = {}) {
  const params = new URLSearchParams({ search, view });
  return request(`/drivers?${params.toString()}`);
}

export function getOverview() {
  return request('/dashboard/overview');
}

export function getMe() {
  return request('/me');
}

// GET /alerts?days=30 returns { today, count, alerts: [...], drivers: [{ id, name }] }.
export function getAlerts({ days = 30 } = {}) {
  return request(`/alerts?days=${days}`);
}

// POST /drivers creates the driver as INVITE_PENDING and returns { driver, inviteCode, inviteLink }.
export function addDriver({ name, phone, vehicle, plate, shift }) {
  return request('/drivers', { method: 'POST', body: { name, phone, vehicle, plate, shift } });
}

// GET /reports?period=WEEK|MONTH|CUSTOM&date=YYYY-MM-DD (date only for CUSTOM, a single day)
export function getReport({ period = 'WEEK', date = '' } = {}) {
  const params = new URLSearchParams({ period });
  if (period === 'CUSTOM' && date) params.set('date', date);
  return request(`/reports?${params.toString()}`);
}

// GET /settings returns { drowsiness, phone, eyesClosed, phoneMoving, popup, daily, weekly }
export function getSettings() {
  return request('/settings');
}

// PATCH /settings: send only the fields that changed; returns the full settings object
export function updateSettings(patch) {
  return request('/settings', { method: 'PATCH', body: patch });
}