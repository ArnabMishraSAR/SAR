import { apiClient } from "./client";

export const authApi = {
  login: (email, password) =>
    apiClient
      .post("/api/auth/login", { email, password, client: "mobile" })
      .then((r) => r.data),

  verifyOtp: (sessionId, otp) =>
    apiClient
      .post("/api/auth/verify-otp", { sessionId, otp })
      .then((r) => r.data),

  verify: () => apiClient.get("/api/auth/verify").then((r) => r.data),

  changePassword: (currentPassword, newPassword) =>
    apiClient
      .post("/api/auth/change-password", { currentPassword, newPassword })
      .then((r) => r.data),

  logout: () => apiClient.post("/api/auth/logout").then((r) => r.data),

  registerPushToken: (token, platform, deviceName) =>
    apiClient
      .post("/api/auth/register-push-token", { token, platform, deviceName })
      .then((r) => r.data),

  unregisterPushToken: (token) =>
    apiClient
      .delete("/api/auth/register-push-token", { data: { token } })
      .then((r) => r.data),

  sendTestPush: () => apiClient.post("/api/auth/test-push").then((r) => r.data),
};
