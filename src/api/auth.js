import { apiClient } from "./client";

export const authApi = {
  login: (email, password) =>
    apiClient.post("/api/auth/login", { email, password }).then((r) => r.data),

  verify: () => apiClient.get("/api/auth/verify").then((r) => r.data),

  changePassword: (currentPassword, newPassword) =>
    apiClient
      .post("/api/auth/change-password", { currentPassword, newPassword })
      .then((r) => r.data),

  logout: () => apiClient.post("/api/auth/logout").then((r) => r.data),
};
