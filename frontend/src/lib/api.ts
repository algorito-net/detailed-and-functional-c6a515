import axios, { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from "axios";

// ─── Axios Instance ───────────────────────────────────────────────────────────

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000",
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// ─── Request Interceptor ──────────────────────────────────────────────────────

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Strip undefined/null query params so FastAPI doesn't receive empty strings
    if (config.params) {
      const cleaned: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(config.params)) {
        if (value !== undefined && value !== null && value !== "") {
          cleaned[key] = value;
        }
      }
      config.params = cleaned;
    }
    return config;
  },
  (error: AxiosError) => Promise.reject(normalizeError(error))
);

// ─── Response Interceptor ─────────────────────────────────────────────────────

api.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError<ApiErrorResponse>) => Promise.reject(normalizeError(error))
);

// ─── Error Normalization ──────────────────────────────────────────────────────

interface ApiErrorResponse {
  detail?: string | { msg: string; type: string; loc: string[] }[];
  message?: string;
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details: string[];

  constructor(message: string, status: number, code: string, details: string[] = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function normalizeError(error: AxiosError<ApiErrorResponse>): ApiError {
  if (!error.response) {
    // Network error or timeout
    const isTimeout = error.code === "ECONNABORTED";
    return new ApiError(
      isTimeout
        ? "The request timed out. Please try again."
        : "Unable to connect to the server. Please check your connection.",
      0,
      isTimeout ? "TIMEOUT" : "NETWORK_ERROR"
    );
  }

  const { status, data } = error.response;
  let message = "An unexpected error occurred.";
  let details: string[] = [];

  if (data?.detail) {
    if (typeof data.detail === "string") {
      message = data.detail;
    } else if (Array.isArray(data.detail)) {
      // FastAPI validation errors
      details = data.detail.map((d) => `${d.loc.join(" → ")}: ${d.msg}`);
      message = "Validation failed. Please check your input.";
    }
  } else if (data?.message) {
    message = data.message;
  } else {
    switch (status) {
      case 400:
        message = "Invalid request. Please check your input.";
        break;
      case 404:
        message = "The requested resource was not found.";
        break;
      case 409:
        message = "A conflict occurred. The resource may already exist.";
        break;
      case 422:
        message = "Validation failed. Please check your input.";
        break;
      case 429:
        message = "Too many requests. Please slow down and try again.";
        break;
      case 500:
        message = "A server error occurred. Please try again later.";
        break;
      case 503:
        message = "The service is temporarily unavailable. Please try again later.";
        break;
      default:
        message = `Request failed with status ${status}.`;
    }
  }

  const codeMap: Record<number, string> = {
    400: "BAD_REQUEST",
    404: "NOT_FOUND",
    409: "CONFLICT",
    422: "UNPROCESSABLE_ENTITY",
    429: "RATE_LIMITED",
    500: "INTERNAL_SERVER_ERROR",
    503: "SERVICE_UNAVAILABLE",
  };

  return new ApiError(message, status, codeMap[status] ?? "UNKNOWN_ERROR", details);
}

// ─── Domain Types ─────────────────────────────────────────────────────────────

export type Difficulty = "easy" | "moderate" | "hard";
export type Category =
  | "coastal"
  | "wildlife"
  | "geological"
  | "forest"
  | "cultural"
  | "sunset"
  | string;

export interface Route {
  id: number;
  name: string;
  slug: string;
  description: string;
  short_description?: string;
  difficulty: Difficulty;
  duration_hours: number;
  distance_km: number;
  price_per_person: number;
  max_participants: number;
  available_slots: number;
  location: string;
  highlights: string[];
  image_url?: string;
  category: Category;
  is_active: boolean;
  rating?: number;
  review_count?: number;
  meeting_point?: string;
  whats_included?: string[];
  created_at?: string;
  updated_at?: string;
}

export interface RouteSlot {
  id: number;
  route_id: number;
  date: string;           // ISO date string: "2026-03-15"
  start_time: string;     // "09:00"
  end_time: string;       // "11:30"
  available_slots: number;
  max_participants: number;
  is_available: boolean;
  guide_name?: string;
}

export interface BookingPayload {
  route_id: number;
  slot_id?: number;
  booking_date: string;   // ISO date: "2026-03-15"
  participants: number;
  guest_name?: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  special_requests?: string;
}

export interface Booking {
  id: number;
  booking_reference: string;
  route_id: number;
  route_name: string;
  slot_id?: number;
  booking_date: string;
  participants: number;
  total_price: number;
  status: "pending" | "confirmed" | "cancelled";
  guest_name: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  special_requests?: string;
  created_at: string;
  updated_at?: string;
}

// ─── Filter / Query Types ─────────────────────────────────────────────────────

export interface RouteFilters {
  category?: Category;
  difficulty?: Difficulty;
  min_price?: number;
  max_price?: number;
  min_duration?: number;
  max_duration?: number;
  location?: string;
  search?: string;
  is_active?: boolean;
  skip?: number;
  limit?: number;
}

export interface PaginatedRoutes {
  items: Route[];
  total: number;
  skip: number;
  limit: number;
}

// ─── API Functions ────────────────────────────────────────────────────────────

/**
 * Fetch a list of routes, optionally filtered.
 * Returns a paginated result or a flat array depending on the backend response.
 */
export async function getRoutes(filters?: RouteFilters): Promise<Route[]> {
  const response = await api.get<Route[] | PaginatedRoutes>("/routes", {
    params: filters,
  });

  const data = response.data;

  // Normalise: backend may return either an array or a paginated wrapper
  if (Array.isArray(data)) {
    return data;
  }
  return data.items ?? [];
}

/**
 * Fetch a single route by its numeric ID.
 */
export async function getRoute(id: number | string): Promise<Route> {
  const response = await api.get<Route>(`/routes/${id}`);
  return response.data;
}

/**
 * Fetch available time slots for a given route.
 * Optionally filter by a specific date ("YYYY-MM-DD").
 */
export async function getRouteSlots(
  routeId: number | string,
  date?: string
): Promise<RouteSlot[]> {
  const response = await api.get<RouteSlot[]>(`/routes/${routeId}/slots`, {
    params: date ? { date } : undefined,
  });
  return response.data;
}

/**
 * Create a new booking for a route.
 */
export async function createBooking(payload: BookingPayload): Promise<Booking> {
  const response = await api.post<Booking>("/bookings", payload);
  return response.data;
}

/**
 * Retrieve an existing booking by its reference string or numeric ID.
 */
export async function getBooking(id: number | string): Promise<Booking> {
  const response = await api.get<Booking>(`/bookings/${id}`);
  return response.data;
}

// ─── Default Export ───────────────────────────────────────────────────────────

export default api;