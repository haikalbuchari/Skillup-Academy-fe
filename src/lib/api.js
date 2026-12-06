const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export async function apiRequest(endpoint, options = {}) {
  if (!API_URL) throw new Error("Alamat backend belum dikonfigurasi. Periksa VITE_API_URL.");
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      ...options.headers,
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });

  let data;
  try { data = await response.json(); }
  catch { throw new Error("Server mengirim respons yang tidak dapat dibaca."); }
  if (!response.ok || data.ok === false) throw new Error(data.message || "Permintaan ke server gagal.");
  return data;
}
