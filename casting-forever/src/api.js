const API_BASE = '/api';

async function request(path, options = {}) {
  const token = localStorage.getItem('cf_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  health: () => request('/health'),
  getServices: (category = 'All') =>
    request(`/services?category=${encodeURIComponent(category)}`),
  getPackages: (category = 'All') =>
    request(`/packages?category=${encodeURIComponent(category)}`),
  getGallery: (category = 'All') =>
    request(`/gallery?category=${encodeURIComponent(category)}`),
  getTestimonials: () => request('/testimonials'),
  createTestimonial: (payload) =>
    request('/testimonials', { method: 'POST', body: JSON.stringify(payload) }),
  createBooking: (payload) =>
    request('/bookings', { method: 'POST', body: JSON.stringify(payload) }),
  trackBooking: (query) =>
    request(`/bookings/track/${encodeURIComponent(query)}`),
  createInquiry: (payload) =>
    request('/inquiries', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),

  // Admin endpoints
  adminOverview: () => request('/admin/overview'),
  adminBookings: (status = 'all') =>
    request(`/admin/bookings?status=${encodeURIComponent(status)}`),
  adminUpdateBooking: (id, status) =>
    request(`/admin/bookings/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    }),
  adminDeleteBooking: (id) =>
    request(`/admin/bookings/${id}`, { method: 'DELETE' }),
  adminInquiries: () => request('/admin/inquiries'),
  adminUpdateInquiry: (id, status) =>
    request(`/admin/inquiries/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    }),
  adminCreatePackage: (payload) =>
    request('/admin/packages', { method: 'POST', body: JSON.stringify(payload) }),
  adminDeletePackage: (id) =>
    request(`/admin/packages/${id}`, { method: 'DELETE' }),
  adminCreateGallery: (payload) =>
    request('/admin/gallery', { method: 'POST', body: JSON.stringify(payload) }),
  adminDeleteGallery: (id) =>
    request(`/admin/gallery/${id}`, { method: 'DELETE' })
};
