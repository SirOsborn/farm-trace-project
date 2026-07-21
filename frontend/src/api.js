export const API_BASE = 'http://127.0.0.1:3000/api';

function getHeaders() {
  const headers = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('token');
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

export async function fetchJson(endpoint) {
  const res = await fetch(`${API_BASE}${endpoint}`, { headers: getHeaders() });
  if (!res.ok) {
    const body = await res.text();
    let msg = body;
    try { msg = JSON.parse(body).error || body; } catch {}
    throw new Error(msg);
  }
  return res.json();
}

export async function postJson(endpoint, data) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const body = await res.text();
    let msg = body;
    try { msg = JSON.parse(body).error || body; } catch {}
    throw new Error(msg);
  }
  return res.json();
}

export async function login(username, password) {
  return postJson('/auth/login', { username, password });
}

export async function uploadPhoto(file) {
  const formData = new FormData();
  formData.append('photo', file);
  const headers = {};
  const token = localStorage.getItem('token');
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}/upload`, {
    method: 'POST',
    headers,
    body: formData,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function getBootstrap() {
  return fetchJson('/bootstrap');
}

export async function getAbi() {
  return fetchJson('/abi');
}

export async function getChainInfo() {
  return fetchJson('/chain-info');
}

export async function getTrace(lotId) {
  return fetchJson(`/trace?lotId=${encodeURIComponent(lotId)}`);
}

export async function createBlock(name, blockType) {
  return postJson('/create-block', { name, blockType });
}

export async function createLot(blockId, name) {
  return postJson('/create-lot', { blockId, name });
}

export async function addDailyLog(inputTuple) {
  return postJson('/add-daily-log', inputTuple);
}

export async function recordHarvest(blockId, lotId, qty, unit, grade) {
  return postJson('/record-harvest', { blockId, lotId, qty, unit, grade });
}

export async function recordMarketTransfer(blockId, lotId, qty, unit, dest, note) {
  return postJson('/record-transfer', { blockId, lotId, qty, unit, dest, note });
}
