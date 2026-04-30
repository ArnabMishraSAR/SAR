import { apiClient } from "./client";

export const inquiriesApi = {
  list: (status = "all") => {
    const url =
      status === "all"
        ? "/api/inquiries?limit=5000"
        : `/api/inquiries?status=${status}&limit=5000`;
    return apiClient.get(url).then((r) => r.data);
  },

  getById: (id) => apiClient.get(`/api/inquiries/${id}`).then((r) => r.data),

  create: (payload) =>
    apiClient.post("/api/inquiries", payload).then((r) => r.data),

  update: (id, payload) =>
    apiClient.put(`/api/inquiries/${id}`, payload).then((r) => r.data),

  remove: (id) => apiClient.delete(`/api/inquiries/${id}`).then((r) => r.data),
};
