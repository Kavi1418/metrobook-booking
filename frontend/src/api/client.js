const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

export function getStoredTokens() {
  return {
    access: localStorage.getItem("reservehub_access") || "",
    refresh: localStorage.getItem("reservehub_refresh") || "",
  };
}

export function setStoredTokens(access, refresh) {
  if (access) localStorage.setItem("reservehub_access", access);
  if (refresh) localStorage.setItem("reservehub_refresh", refresh);
}

export function clearStoredTokens() {
  localStorage.removeItem("reservehub_access");
  localStorage.removeItem("reservehub_refresh");
  localStorage.removeItem("reservehub_user");
}

function extractErrorMessage(payload) {
  if (!payload) return "Request failed. Please try again.";
  if (typeof payload === "string") return payload;
  if (payload.detail) return payload.detail;
  if (payload.non_field_errors?.length) return payload.non_field_errors[0];

  const firstKey = Object.keys(payload)[0];
  if (firstKey) {
    const val = payload[firstKey];
    if (Array.isArray(val) && val.length > 0) {
      return `${firstKey.replace(/_/g, " ")}: ${val[0]}`;
    }
    if (typeof val === "string") return val;
  }
  return "Request failed. Please check your input.";
}

export async function apiRequest(path, { method = "GET", body, auth = true } = {}) {
  const headers = {
    "Content-Type": "application/json",
  };

  if (auth) {
    const { access } = getStoredTokens();
    if (access) {
      headers.Authorization = `Bearer ${access}`;
    }
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 204) {
    return null;
  }

  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!response.ok) {
    const error = new Error(extractErrorMessage(data));
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  // Auth
  login: (payload) => apiRequest("/api/auth/login/", { method: "POST", body: payload, auth: false }),
  register: (payload) => apiRequest("/api/auth/register/", { method: "POST", body: payload, auth: false }),
  me: () => apiRequest("/api/auth/me/"),

  // Categories & Services
  getCategories: () => apiRequest("/api/categories/", { auth: false }),
  getServices: (params = {}, includeAuth = false) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== "") {
        query.set(key, String(val));
      }
    });
    const qs = query.toString();
    return apiRequest(`/api/services/${qs ? `?${qs}` : ""}`, { auth: includeAuth });
  },
  getService: (id) => apiRequest(`/api/services/${id}/`, { auth: false }),
  getServiceAvailability: (id, date) => {
    const qs = date ? `?date=${encodeURIComponent(date)}` : "";
    return apiRequest(`/api/services/${id}/availability/${qs}`, { auth: false });
  },
  createService: (payload) => apiRequest("/api/services/", { method: "POST", body: payload }),
  updateService: (id, payload) => apiRequest(`/api/services/${id}/`, { method: "PATCH", body: payload }),
  deleteService: (id) => apiRequest(`/api/services/${id}/`, { method: "DELETE" }),

  // Bookings & Admin
  getBookings: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== "") {
        query.set(key, String(val));
      }
    });
    const qs = query.toString();
    return apiRequest(`/api/bookings/${qs ? `?${qs}` : ""}`);
  },
  createBooking: (payload) => apiRequest("/api/bookings/", { method: "POST", body: payload }),
  updateBookingStatus: (id, status) =>
    apiRequest(`/api/bookings/${id}/status/`, { method: "PATCH", body: { status } }),
  deleteBooking: (id) => apiRequest(`/api/bookings/${id}/`, { method: "DELETE" }),
  getAdminStats: () => apiRequest("/api/admin/stats/"),
};
