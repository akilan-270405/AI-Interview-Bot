import axios from "axios";

// In dev (Vite @ 5173), call relative "/api" so the Vite proxy forwards to the backend
// In prod, use VITE_API_URL (e.g., https://api.example.com/api) or fall back to current origin
const baseURL = (() => {
  if (typeof window === "undefined") return process.env.VITE_API_URL || "http://localhost:5000/api";
  if (import.meta.env.DEV) return "/api"; // relies on vite.config.js proxy
  return import.meta.env.VITE_API_URL || `${window.location.origin}/api`;
})();

const API = axios.create({
  baseURL,
  timeout: 15000,
});

// Attach token + headers
API.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }

  if (!config.headers["Content-Type"]) {
    if (!(config.data instanceof FormData)) {
      config.headers["Content-Type"] = "application/json";
    }
  }

  console.log(`[API] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
  return config;
});

// Handle errors
API.interceptors.response.use(
  (res) => res,
  (err) => {
    const { config, response } = err || {};
    console.error(
      `[API ERROR] ${config?.method?.toUpperCase()} ${config?.baseURL}${config?.url} -> ${
        response?.status || "NO_RESPONSE"
      }`,
      response?.data || err?.message
    );
    return Promise.reject(err);
  }
);

export default API;
