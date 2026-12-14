import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import { DesktopShell } from "../app/DesktopShell";
import { LoginPage } from "../features/authentication/LoginPage";
import { useSessionStore } from "../features/authentication/sessionStore";

const ProtectedRoute = () => {
  const token = useSessionStore((state) => state.token);
  return token ? <Outlet /> : <Navigate to="/login" replace />;
};

export const AppRoutes = () => <Routes><Route path="/login" element={<LoginPage />} /><Route element={<ProtectedRoute />}><Route path="/" element={<DesktopShell />} /><Route path="/chats/:chatId" element={<DesktopShell />} /></Route><Route path="*" element={<Navigate to="/" replace />} /></Routes>;
