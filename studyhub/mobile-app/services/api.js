import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

// ─────────────────────────────
// Backend URL
// ─────────────────────────────
const BASE_URL = "http://172.16.44.57:5000/api";

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 20000,
});

// ─────────────────────────────
// Attach JWT token automatically
// ─────────────────────────────
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem("studyhub_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ─────────────────────────────
// Handle API errors
// ─────────────────────────────
api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      "Network error";

    return Promise.reject(new Error(message));
  }
);

// ─────────────────────────────
// AUTH API
// ─────────────────────────────
export const authAPI = {

  register: (data) =>
    api.post("/auth/register", data),

  login: (data) =>
    api.post("/auth/login", data),

  me: () =>
    api.get("/auth/me"),

};


// ─────────────────────────────
// NOTES API
// ─────────────────────────────
export const notesAPI = {

  // Get all notes
  getAll: (params) =>
    api.get("/notes", { params }),

  // Get note by ID
  getById: (id) =>
    api.get(`/notes/${id}`),

  // Delete note
  delete: (id) =>
    api.delete(`/notes/${id}`),

  // Upload note
  upload: async (file, title, description, subject, branch, year, semester) => {

    const formData = new FormData();

    const fileData = {
      uri: file.uri,
      name: file.name ? file.name : "note.pdf",
      type: "application/pdf"
    };

    formData.append("file", fileData);

    formData.append("title", title);
    formData.append("description", description || "");
    formData.append("subject", subject);
    formData.append("branch", branch);
    formData.append("year", String(year));
    formData.append("semester", String(semester));

    const response = await api.post("/notes", formData);

    return response;
  },

};

export default api;