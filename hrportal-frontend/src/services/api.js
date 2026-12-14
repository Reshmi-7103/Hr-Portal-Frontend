
import axios from "axios";

// Central Axios configuration for communicating with Spring Boot.
const api = axios.create({
  baseURL: "http://localhost:8080/api",
});

// Attach JWT token to every request.
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Let Axios set the correct Content-Type automatically.
    // FormData requests need multipart/form-data with boundary.
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    } else if (config.data && typeof config.data === "object") {
      config.headers["Content-Type"] = "application/json";
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
