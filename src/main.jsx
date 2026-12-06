import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import "./index.css";
import App from "./App.jsx";
import RequireAuth from "./components/RequireAuth.jsx";
import LoginMahasiswa from "./pages/LoginMahasiswa.jsx";
import DashboardMahasiswa from "./pages/DashboardMahasiswa.jsx";
import LoginTentor from "./pages/LoginTentor.jsx";
import DashboardTentor from "./pages/DashboardTentor.jsx";
import { useAuthMahasiswa } from "./hooks/useAuthMahasiswa";
import { useAuthTentor } from "./hooks/useAuthTentor";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/login" element={<LoginMahasiswa />} />
        <Route
          path="/dashboard-mahasiswa"
          element={
            <RequireAuth useAuth={useAuthMahasiswa} tujuan="/login">
              <DashboardMahasiswa />
            </RequireAuth>
          }
        />
        <Route path="/login-tentor" element={<LoginTentor />} />
        <Route
          path="/dashboard-tentor"
          element={
            <RequireAuth useAuth={useAuthTentor} tujuan="/login-tentor">
              <DashboardTentor />
            </RequireAuth>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>
);
