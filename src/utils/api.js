const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

async function request(path, opts = {}) {
  const url = `${API_BASE}${path}`;
  const headers = Object.assign({ 'Content-Type': 'application/json' }, opts.headers || {});
  const res = await fetch(url, Object.assign({}, opts, { headers }));
  const text = await res.text();
  try {
    return JSON.parse(text || '{}');
  } catch (e) {
    return { raw: text };
  }
}

export async function signup(email, password, role = 'student') {
  return request('/auth/signup', { method: 'POST', body: JSON.stringify({ email, password, role }) });
}

export async function login(email, password) {
  return request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
}

export async function chat(token, message) {
  return request('/chat', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify({ message }) });
}
