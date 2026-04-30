import { apiClient } from "./client";

export const teamApi = {
  list: (published = "all") =>
    apiClient.get(`/api/team?published=${published}`).then((r) => r.data),

  getById: (id) => apiClient.get(`/api/team/${id}`).then((r) => r.data),

  create: (payload) => apiClient.post("/api/team", payload).then((r) => r.data),

  update: (id, payload) =>
    apiClient.put(`/api/team/${id}`, payload).then((r) => r.data),

  remove: (id) => apiClient.delete(`/api/team/${id}`).then((r) => r.data),

  addToCSR: (memberId) =>
    apiClient
      .post("/api/team/add-to-csr", { memberId })
      .then((r) => r.data),

  uploadImage: async (uri, filename = "upload.jpg") => {
    const form = new FormData();
    form.append("file", {
      uri,
      name: filename,
      type: "image/jpeg",
    });
    const { data } = await apiClient.post("/api/upload", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },
};
