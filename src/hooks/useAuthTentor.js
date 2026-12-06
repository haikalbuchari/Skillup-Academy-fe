import { useCallback, useState } from "react";
import { emailValid } from "../utils/validasi";
import { apiRequest } from "../lib/api";

const KEY_SESI = "skillup:sesi-tentor";
const bacaSesi = () => {
  try { return JSON.parse(localStorage.getItem(KEY_SESI) || "null"); }
  catch { return null; }
};

export function useAuthTentor() {
  const [sesi, setSesi] = useState(bacaSesi);
  const simpanSesi = useCallback((data) => {
    const rec = { ...data.user, token: data.token };
    localStorage.setItem(KEY_SESI, JSON.stringify(rec));
    setSesi(rec);
    return { ok: true };
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const e = (email || "").trim().toLowerCase();
    if (!e) return { ok: false, error: "Email wajib diisi." };
    if (!emailValid(e)) return { ok: false, error: "Format email tidak valid." };
    if (!password || password.length < 6) return { ok: false, error: "Password minimal 6 karakter." };
    try { return simpanSesi(await apiRequest("/auth/tentor/login", { method: "POST", body: { email: e, password } })); }
    catch (error) { return { ok: false, error: error.message }; }
  }, [simpanSesi]);

  const daftar = useCallback(async ({ nama, email, password, mentorId }) => {
    const n = (nama || "").trim(); const e = (email || "").trim().toLowerCase();
    if (!n) return { ok: false, error: "Nama lengkap wajib diisi." };
    if (!e) return { ok: false, error: "Email wajib diisi." };
    if (!emailValid(e)) return { ok: false, error: "Format email tidak valid." };
    if (!password || password.length < 6) return { ok: false, error: "Password minimal 6 karakter." };
    if (!mentorId) return { ok: false, error: "Silakan pilih identitas mentor." };
    try { return simpanSesi(await apiRequest("/auth/tentor/register", { method: "POST", body: { nama: n, email: e, password, mentorId } })); }
    catch (error) { return { ok: false, error: error.message }; }
  }, [simpanSesi]);

  const loginDemo = useCallback(() => ({ ok: false, error: "Login demo lokal sudah dinonaktifkan. Silakan daftar akun tentor terlebih dahulu." }), []);
  const logout = useCallback(() => { localStorage.removeItem(KEY_SESI); setSesi(null); }, []);
  return { sesi, login, daftar, logout, loginDemo };
}
