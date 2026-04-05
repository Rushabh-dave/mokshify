/**
 * Mock API service — simulates backend REST calls.
 * Replace these with real fetch/axios calls when backend is ready.
 */

import {
  mockPanditProfile,
  mockEvents,
  mockOrders,
  mockUserOrders,
  mockStats,
  mockVideos,
} from './mockData';

const delay = (ms = 600) => new Promise((res) => setTimeout(res, ms));

function getAuthHeader() {
  try {
    const raw = localStorage.getItem('pooja_auth');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.token) {
        return { 'Authorization': `Bearer ${parsed.token}` };
      }
    }
  } catch (e) {
    // Ignore error
  }
  return {};
}

// ── Auth ──
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000') + '/api';

export async function apiLogin(email, password) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.detail || 'Login failed');
  }

  const data = await response.json();
  if (data.user && data.user.role) data.user.role = data.user.role.toLowerCase();
  return data; // { user, token }
}

export async function apiSignup(data) {
  // Map form fields to the backend UserCreate schema
  const payload = {
    full_name: data.full_name,
    email: data.email,
    password: data.password,
    role: data.role ? data.role.toUpperCase() : 'USER',
  };

  // Only append pandit-specific fields if role is PANDIT
  if (payload.role === 'PANDIT') {
    payload.experience_years = data.experience_years;
    payload.bio = data.bio;
  }

  const response = await fetch(`${API_BASE_URL}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.detail || 'Signup failed');
  }

  const responseData = await response.json();
  if (responseData.user && responseData.user.role) responseData.user.role = responseData.user.role.toLowerCase();
  return responseData; // { user, token }
}

// ── Events ──
export async function apiGetEvents() {
  const response = await fetch(`${API_BASE_URL}/events`, {
    headers: { ...getAuthHeader() }
  });
  if (!response.ok) throw new Error('Failed to fetch events');
  const items = await response.json();
  // Standardize status for frontend filters: UPCOMING -> upcoming
  return items.map(item => ({ ...item, status: item.status.toLowerCase() }));
}

export async function apiCreateEvent(eventData) {
  const response = await fetch(`${API_BASE_URL}/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
    body: JSON.stringify(eventData),
  });
  if (!response.ok) throw new Error('Failed to create event');
  const newEvent = await response.json();
  return { ...newEvent, status: newEvent.status.toLowerCase() };
}

// ── Orders ──

export async function apiCreateOrder(orderData) {
  const response = await fetch(`${API_BASE_URL}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
    body: JSON.stringify(orderData),
  });
  if (!response.ok) throw new Error('Failed to create order');
  return response.json();
}

export async function apiGetPanditOrders() {
  const response = await fetch(`${API_BASE_URL}/orders/pandit`, {
    headers: { ...getAuthHeader() }
  });
  if (!response.ok) throw new Error('Failed to fetch pandit orders');
  return response.json();
}

export async function apiGetUserOrders() {
  const response = await fetch(`${API_BASE_URL}/orders/user`, {
    headers: { ...getAuthHeader() }
  });
  if (!response.ok) throw new Error('Failed to fetch user orders');
  return response.json();
}

// ── Profile ──
export async function apiUpdateProfile(profileData) {
  await delay();
  return { ...profileData, updated_at: new Date().toISOString() };
}

// ── Stats ──
export async function apiGetPanditStats() {
  const response = await fetch(`${API_BASE_URL}/orders/stats/pandit`, {
    headers: { ...getAuthHeader() }
  });
  if (!response.ok) throw new Error('Failed to fetch pandit stats');
  return response.json();
}

export async function apiGetUserStats() {
  const response = await fetch(`${API_BASE_URL}/orders/stats/user`, {
    headers: { ...getAuthHeader() }
  });
  if (!response.ok) throw new Error('Failed to fetch user stats');
  return response.json();
}

// ── Events (single) ──
export async function apiGetEvent(eventId) {
  const response = await fetch(`${API_BASE_URL}/events/${eventId}`, {
    headers: { ...getAuthHeader() }
  });
  if (!response.ok) throw new Error('Event not found');
  const event = await response.json();
  return { ...event, status: event.status.toLowerCase() };
}

// ── Orders for event (pandit side) ──
export async function apiGetOrdersForEvent(eventId) {
  // Use pandit orders and filter by event_id client-side
  const allOrders = await apiGetPanditOrders();
  return allOrders.filter((o) => o.event_id === Number(eventId));
}

// ── Videos ──

// GET /videos/event/{event_id}/common
export async function apiGetCommonVideo(eventId) {
  const response = await fetch(`${API_BASE_URL}/videos/event/${eventId}/common`, {
    headers: { ...getAuthHeader() }
  });
  if (!response.ok) return null;
  const data = await response.json();
  return data || null;
}

// GET /videos/order/{order_id} → { personalized, merged }
export async function apiGetOrderVideos(orderId) {
  const response = await fetch(`${API_BASE_URL}/videos/order/${orderId}`, {
    headers: { ...getAuthHeader() }
  });
  if (!response.ok) return { personalized: null, merged: null };
  return response.json();
}

// GET /videos/event/{event_id}/summary — Pandit manage videos page
export async function apiGetEventVideoSummary(eventId) {
  const response = await fetch(`${API_BASE_URL}/videos/event/${eventId}/summary`, {
    headers: { ...getAuthHeader() }
  });
  if (!response.ok) throw new Error('Failed to fetch video summary');
  return response.json();
}

// POST /videos/common — Upload common video file
export async function apiUploadCommonVideo(eventId, file) {
  const formData = new FormData();
  formData.append('event_id', eventId);
  formData.append('file', file);

  const response = await fetch(`${API_BASE_URL}/videos/common`, {
    method: 'POST',
    headers: { ...getAuthHeader() },
    body: formData,
  });
  if (!response.ok) throw new Error('Failed to upload common video');
  return response.json();
}

// POST /videos/personalized — Upload personalized video file
export async function apiUploadPersonalizedVideo(eventId, orderId, file) {
  const formData = new FormData();
  formData.append('event_id', eventId);
  formData.append('order_id', orderId);
  formData.append('file', file);

  const response = await fetch(`${API_BASE_URL}/videos/personalized`, {
    method: 'POST',
    headers: { ...getAuthHeader() },
    body: formData,
  });
  if (!response.ok) throw new Error('Failed to upload personalized video');
  return response.json();
}

// Kept for legacy mock references — will no longer be used
export async function apiGetVideos(eventId) {
  return [];
}

export async function apiGetUserOrderDetail(orderId) {
  const response = await fetch(`${API_BASE_URL}/orders/${orderId}/detail`, {
    headers: { ...getAuthHeader() }
  });
  if (!response.ok) throw new Error('Order not found');
  return response.json();
}

