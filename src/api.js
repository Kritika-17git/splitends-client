const BASE = import.meta.env.VITE_API_URL || '/api';

function getToken() {
  return localStorage.getItem('splitends_token');
}

async function request(method, path, body) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(BASE + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const api = {
  // Auth
  signup: (body)           => request('POST', '/auth/signup', body),
  login:  (body)           => request('POST', '/auth/login',  body),

  // Allowance
  getAllowance:    ()       => request('GET',  '/allowance'),
  updateAllowance:(body)   => request('PUT',   '/allowance', body),

  // Splits
  createSplit: (body)      => request('POST', '/splits', body),
  getSplits:   ()          => request('GET',  '/splits'),

  // Requests
  getPending:  ()          => request('GET',  '/requests/pending'),
  acceptReq:   (id)        => request('POST', `/requests/${id}/accept`),
  denyReq:     (id)        => request('POST', `/requests/${id}/deny`),
  markPaid:    (id)        => request('POST', `/requests/${id}/paid`),

  // People
  getPeople:   ()          => request('GET',  '/people'),
  checkUser:   (username)  => request('GET',  `/people/check/${username}`),
};
