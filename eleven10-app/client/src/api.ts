const BASE = "/api";

function getToken() {
  return localStorage.getItem("eleven10_token");
}

async function request(path: string, options: RequestInit = {}) {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, { ...options, headers });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Erro inesperado. Tente novamente.");
  }
  return data;
}

export const api = {
  register: (body: { name: string; email: string; password: string; sport?: string; bio?: string; city?: string }) =>
    request("/auth/register", { method: "POST", body: JSON.stringify(body) }),
  login: (body: { email: string; password: string }) =>
    request("/auth/login", { method: "POST", body: JSON.stringify(body) }),

  me: () => request("/users/me"),
  updateMe: (body: Partial<{ name: string; sport: string; bio: string; city: string }>) =>
    request("/users/me", { method: "PUT", body: JSON.stringify(body) }),
  deleteMe: () => request("/users/me", { method: "DELETE" }),
  listUsers: (search = "") => request(`/users${search ? `?search=${encodeURIComponent(search)}` : ""}`),
  getUser: (id: string) => request(`/users/${id}`),

  listPosts: (userId?: string) => request(`/posts${userId ? `?user_id=${userId}` : ""}`),
  createPost: (content: string) => request("/posts", { method: "POST", body: JSON.stringify({ content }) }),
  updatePost: (id: string, content: string) =>
    request(`/posts/${id}`, { method: "PUT", body: JSON.stringify({ content }) }),
  deletePost: (id: string) => request(`/posts/${id}`, { method: "DELETE" }),

  listConnections: () => request("/connections"),
  requestConnection: (target_id: string) =>
    request("/connections", { method: "POST", body: JSON.stringify({ target_id }) }),
  acceptConnection: (id: string) => request(`/connections/${id}`, { method: "PUT" }),
  removeConnection: (id: string) => request(`/connections/${id}`, { method: "DELETE" }),
};

export function saveToken(token: string) {
  localStorage.setItem("eleven10_token", token);
}
export function clearToken() {
  localStorage.removeItem("eleven10_token");
}
export function isLoggedIn() {
  return Boolean(getToken());
}
