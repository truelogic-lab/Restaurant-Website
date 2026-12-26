let authToken = '';

export function setApiToken(token) {
  authToken = token || '';
}

export async function apiRequest(path, { method = 'GET', body, auth = false } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth && authToken) headers.Authorization = `Bearer ${authToken}`;

  const res = await fetch(path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const message = (data && (data.error || data.message)) || `Request failed (${res.status})`;
    const error = new Error(message);
    error.status = res.status;
    throw error;
  }

  return data;
}

export const apiGet = (path, opts = {}) => apiRequest(path, { ...opts, method: 'GET' });
export const apiPost = (path, body, opts = {}) => apiRequest(path, { ...opts, method: 'POST', body });
export const apiPut = (path, body, opts = {}) => apiRequest(path, { ...opts, method: 'PUT', body });
export const apiPatch = (path, body, opts = {}) => apiRequest(path, { ...opts, method: 'PATCH', body });
