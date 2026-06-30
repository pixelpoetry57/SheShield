const API = {
  get: async (path) => {
    const res = await fetch(CONFIG.API_URL + path, { headers: Auth.headers() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error); return data;
  },
  post: async (path, body) => {
    const res = await fetch(CONFIG.API_URL + path, { method: 'POST', headers: Auth.headers(), body: JSON.stringify(body) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error); return data;
  },
  delete: async (path) => {
    const res = await fetch(CONFIG.API_URL + path, { method: 'DELETE', headers: Auth.headers() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error); return data;
  },
  patch: async (path, body = {}) => {
    const res = await fetch(CONFIG.API_URL + path, { method: 'PATCH', headers: Auth.headers(), body: JSON.stringify(body) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error); return data;
  }
};
