
import axios from "axios";

const API = axios.create({
  // baseURL: "http://localhost:5000/api",
  baseURL: "https://patient-management-system-ovjj.onrender.com/api",
  headers: {
    "Content-Type": "application/json"
  }
});

// Automatically attach doctor authentication token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("medicare_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Handle API responses
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const token = localStorage.getItem("medicare_token");

      if (token) {
        localStorage.removeItem("medicare_token");
        localStorage.removeItem("medicare_doctor");
        
        if (window.location.pathname !== "/login") {
          window.location.href = "/login";
        }
      }
    }

    return Promise.reject(error);
  }
);

export default API;
