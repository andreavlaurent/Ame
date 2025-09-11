const API_BASE = import.meta?.env?.VITE_API_BASE_URL || '/api';

async function http(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`${res.status} ${res.statusText}: ${text}`);
  }
  return res.status === 204 ? null : res.json();
}

export const base44 = {
  entities: {
    Task: {
      async list(sort) {
        const params = new URLSearchParams();
        if (sort) params.set('sort', sort);
        return http(`/tasks?${params.toString()}`);
      },
      async filter(filter) {
        const params = new URLSearchParams();
        if (filter) params.set('filter', JSON.stringify(filter));
        return http(`/tasks?${params.toString()}`);
      },
      async create(payload) {
        return http('/tasks', { method: 'POST', body: payload });
      },
      async update(id, payload) {
        return http(`/tasks/${id}`, { method: 'PATCH', body: payload });
      },
      async delete(id) {
        return http(`/tasks/${id}`, { method: 'DELETE' });
      },
    },
    Category: {
      async list() {
        return http('/categories');
      },
      async create(payload) {
        return http('/categories', { method: 'POST', body: payload });
      },
      async update(id, payload) {
        return http(`/categories/${id}`, { method: 'PATCH', body: payload });
      },
      async delete(id) {
        return http(`/categories/${id}`, { method: 'DELETE' });
      },
    },
  },
  auth: {
    async me() {
      return http('/users/me');
    },
    async list() {
      return http('/users');
    },
    async filter(filter) {
      const params = new URLSearchParams();
      if (filter) params.set('filter', JSON.stringify(filter));
      return http(`/users?${params.toString()}`);
    },
  },
};
