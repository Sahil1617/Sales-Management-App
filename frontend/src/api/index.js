import axios from "axios";

const isProduction = window.location.hostname !== "localhost";

const api = axios.create({
  baseURL: isProduction
    ? "https://sales-management-backend-a9vz.onrender.com/api"
    : "http://localhost:5000/api"
});

export const setToken = (token) => {
  api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
};

export default api; 