import axios from "axios";

/**
 * Central Axios instance.
 *
 * WHAT WAS WRONG:
 *   The old api.js had zero interceptors — the JWT token was
 *   never attached to any request. Every /applications call
 *   hit the JwtFilter with no Authorization header, so
 *   userId was always null.
 *
 * WHAT THIS FIXES:
 *   1. Request interceptor  → reads token from localStorage
 *                             and attaches "Authorization: Bearer <token>"
 *                             to every outgoing request automatically.
 *   2. Response interceptor → if the server returns 401 (token
 *                             expired or missing), clears localStorage
 *                             and redirects to /login immediately.
 */
const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080",
    headers: {
        "Content-Type": "application/json"
    }
});

// ── REQUEST: attach JWT ───────────────────────────────────────
API.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// ── RESPONSE: handle expired / invalid token ─────────────────
API.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            window.location.href = "/login";
        }
        return Promise.reject(error);
    }
);

export default API;