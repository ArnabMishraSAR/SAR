import { apiClient } from "./client";

export const csrApi = {
  list: (published = "true") =>
    apiClient.get(`/api/csr?published=${published}`).then((r) => r.data),
};
