const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:3001").replace(/\/$/, "");
const CLIENT_ID_STORAGE_KEY = "medione-client-id-v1";

function getClientId() {
  try {
    let clientId = window.localStorage.getItem(CLIENT_ID_STORAGE_KEY);
    if (!clientId) {
      clientId = globalThis.crypto?.randomUUID?.() || `medione-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
      window.localStorage.setItem(CLIENT_ID_STORAGE_KEY, clientId);
    }
    return clientId;
  } catch {
    // The backend uses a local-development fallback when this header is omitted.
    return "local-development-client";
  }
}

async function request(path, options = {}) {
  const headers = new Headers(options.headers || {});
  headers.set("X-Client-Id", getClientId());

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data?.error?.message || data?.message || `Request failed (${response.status}).`;
    throw new Error(message);
  }
  return data;
}

export const assistantService = {
  getApiBaseUrl: () => API_BASE_URL,

  async checkHealth() {
    const response = await fetch(`${API_BASE_URL}/api/health`);
    if (!response.ok) throw new Error("The MediOne backend is not reachable.");
    return response.json();
  },

  async getConversations() {
    const data = await request("/api/ai/conversations");
    return data.conversations || [];
  },

  async getConversation(id) {
    const data = await request(`/api/ai/conversations/${encodeURIComponent(id)}`);
    return data.conversation;
  },

  async sendMessage({ message, conversationId, prescription }) {
    const body = new FormData();
    if (message) body.append("message", message);
    if (conversationId) body.append("conversationId", conversationId);
    if (prescription) body.append("prescription", prescription);

    return request("/api/ai/chat", {
      method: "POST",
      body,
    });
  },
};
