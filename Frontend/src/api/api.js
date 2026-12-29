import axios from "axios";

const api = axios.create({
  baseURL: "https://localhost:7274/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Prathi request ki mundu localStorage lo unna JWT token ni header lo add chestundi
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;