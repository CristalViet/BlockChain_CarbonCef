const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000";

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || res.statusText);
  }
  return res.json();
}

export function setAuthHeader(token?: string): Record<string, string> {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const api = {
  login: (email: string, password: string) =>
    request<{ token: string; user: any }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (email: string, password: string) =>
    request("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  getProfile: (token: string) =>
    request("/auth/profile", { headers: setAuthHeader(token) }),
  updateWallet: (token: string, wallet: string) =>
    request("/auth/profile/wallet", {
      method: "PUT",
      headers: setAuthHeader(token),
      body: JSON.stringify({ wallet }),
    }),
  projects: (token: string) =>
    request("/projects", { headers: setAuthHeader(token) }),
  createClaim: (token: string, projectId: string) =>
    request("/claims", {
      method: "POST",
      headers: setAuthHeader(token),
      body: JSON.stringify({ projectId }),
    }),
  listClaims: (token: string) =>
    request("/claims", { headers: setAuthHeader(token) }),
  getClaim: (token: string, id: string) =>
    request(`/claims/${id}`, { headers: setAuthHeader(token) }),
  approve: (token: string, id: string) =>
    request(`/claims/${id}/approve`, {
      method: "POST",
      headers: setAuthHeader(token),
    }),
  reject: (token: string, id: string, reason?: string) =>
    request(`/claims/${id}/reject`, {
      method: "POST",
      headers: setAuthHeader(token),
      body: JSON.stringify({ reason }),
    }),
  uploadFile: async (token: string, id: string, file: File, customName?: string) => {
    const form = new FormData();
    form.append("file", file);
    if (customName) {
      form.append("customName", customName);
    }
    const res = await fetch(`${API_BASE}/claims/${id}/files`, {
      method: "POST",
      headers: setAuthHeader(token),
      body: form,
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },
  admin: {
    users: (token: string) =>
      request("/admin/users", { headers: setAuthHeader(token) }),
    setUserRole: (token: string, userId: string, role: "USER" | "AUDITOR" | "ADMIN") =>
      request(`/admin/users/${userId}/role`, {
        method: "POST",
        headers: setAuthHeader(token),
        body: JSON.stringify({ role }),
      }),
    createProject: (token: string, name: string, description: string) =>
      request("/admin/projects", {
        method: "POST",
        headers: setAuthHeader(token),
        body: JSON.stringify({ name, description }),
      }),
    updateProject: (
      token: string,
      projectId: string,
      data: { name?: string; description?: string }
    ) =>
      request(`/admin/projects/${projectId}`, {
        method: "PATCH",
        headers: setAuthHeader(token),
        body: JSON.stringify(data),
      }),
    deleteProject: (token: string, projectId: string) =>
      request(`/admin/projects/${projectId}`, {
        method: "DELETE",
        headers: setAuthHeader(token),
      }),
  },
  marketplace: {
    createListing: (token: string, claimId: string, price: number, quantity: number) =>
      request("/market/listings", {
        method: "POST",
        headers: setAuthHeader(token),
        body: JSON.stringify({ claimId, price, quantity }),
      }),
    listListings: (status?: string) =>
      request(`/market/listings${status ? `?status=${status}` : ""}`),
    getListing: (id: string) => request(`/market/listings/${id}`),
    createOrder: (token: string, listingId: string, quantity: number) =>
      request("/market/orders", {
        method: "POST",
        headers: setAuthHeader(token),
        body: JSON.stringify({ listingId, quantity }),
      }),
    getMyOrders: (token: string) =>
      request("/market/orders/my", { headers: setAuthHeader(token) }),
    getMyListings: (token: string) =>
      request("/market/listings/my", { headers: setAuthHeader(token) }),
    cancelOrder: (token: string, orderId: string) =>
      request(`/market/orders/${orderId}/cancel`, {
        method: "POST",
        headers: setAuthHeader(token),
      }),
    markOrderPaid: (token: string, orderId: string) =>
      request(`/market/orders/${orderId}/paid`, {
        method: "POST",
        headers: setAuthHeader(token),
      }),
    closeListing: (token: string, listingId: string) =>
      request(`/market/listings/${listingId}/close`, {
        method: "POST",
        headers: setAuthHeader(token),
      }),
  },
};

