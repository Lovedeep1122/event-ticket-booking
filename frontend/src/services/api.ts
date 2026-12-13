import type {
  AuthResponse,
  BookingItem,
  CreateEventPayload,
  EventItem,
  SearchFilters,
  UpdateEventPayload,
} from "../types";

const API_BASE = import.meta.env.VITE_API_URL || "/api";

function getToken(): string | null {
  return localStorage.getItem("token");
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }

  return data as T;
}

export const api = {
  register: (payload: { name: string; email: string; password: string }) =>
    request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getEvents: (includePast = false) =>
    request<EventItem[]>(`/events${includePast ? "?includePast=true" : ""}`),

  searchEvents: (filters: SearchFilters) => {
    const params = new URLSearchParams();
    if (filters.name?.trim()) params.set("name", filters.name.trim());
    if (filters.category?.trim()) params.set("category", filters.category.trim());
    if (filters.venue?.trim()) params.set("venue", filters.venue.trim());
    if (filters.minPrice?.trim()) params.set("minPrice", filters.minPrice.trim());
    if (filters.maxPrice?.trim()) params.set("maxPrice", filters.maxPrice.trim());
    if (filters.date?.trim()) params.set("date", filters.date.trim());
    if (filters.includePast) params.set("includePast", "true");

    const qs = params.toString();
    return request<EventItem[]>(`/events/search${qs ? `?${qs}` : ""}`);
  },

  createEvent: (payload: CreateEventPayload) =>
    request<EventItem>("/events", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateEvent: (id: string, payload: UpdateEventPayload) =>
    request<EventItem>(`/events/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  deleteEvent: (id: string) =>
    request<{ message: string }>(`/events/${id}`, {
      method: "DELETE",
    }),

  addSeats: (id: string, seats: number) =>
    request<EventItem>(`/events/${id}/add-seats`, {
      method: "POST",
      body: JSON.stringify({ seats }),
    }),

  bookTickets: (eventId: string, tickets: number) =>
    request<BookingItem>(`/events/${eventId}/book`, {
      method: "POST",
      body: JSON.stringify({ tickets }),
    }),

  getMyBookings: () => request<BookingItem[]>("/bookings/me"),

  cancelBooking: (bookingId: string) =>
    request<BookingItem>(`/bookings/${bookingId}/cancel`, {
      method: "POST",
    }),
};