// src/lib/api.ts
import axios from "axios";
import Cookies from "js-cookie";

const API_BASE = process.env.API_URL || "http://localhost:3000";

export function getApiClient() {
  const token = Cookies.get("token"); // only available in browser
  const instance = axios.create({
    baseURL: API_BASE,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  instance.interceptors.response.use(
    (res) => res,
    (err) => {
      // If unauthorized — remove token and redirect to login
      if (err?.response?.status === 401) {
        Cookies.remove("token");
        if (typeof window !== "undefined") window.location.href = "/login";
      }
      return Promise.reject(err);
    }
  );

  return instance;
}
