import { Navigate, useLocation } from "react-router-dom";
import { useAuthMahasiswa } from "../hooks/useAuthMahasiswa";

export default function RequireAuth({ children, useAuth = useAuthMahasiswa, tujuan = "/login" }) {
  const { sesi } = useAuth();
  const lokasi = useLocation();

  if (!sesi) {
    return <Navigate to={tujuan} replace state={{ dari: lokasi.pathname }} />;
  }

  return children;
}
