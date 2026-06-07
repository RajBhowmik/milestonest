import * as React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, RequireAuth } from "@/hooks/useAuth";
import { ToastProvider } from "@/components/ui/toast";

import LandingPage from "@/pages/LandingPage";
import LoginPage from "@/pages/LoginPage";
import RegisterPage from "@/pages/RegisterPage";
import DashboardPage from "@/pages/DashboardPage";
import AddChildPage from "@/pages/AddChildPage";
import ChildProfilePage from "@/pages/ChildProfilePage";
import PhotosPage from "@/pages/PhotosPage";
import BooksListPage from "@/pages/BooksListPage";
import BookEditorPage from "@/pages/BookEditorPage";
import SharedBookPage from "@/pages/SharedBookPage";
import SettingsPage from "@/pages/SettingsPage";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/shared/:token" element={<SharedBookPage />} />

            <Route path="/dashboard" element={<RequireAuth><DashboardPage /></RequireAuth>} />
            <Route path="/children/new" element={<RequireAuth><AddChildPage /></RequireAuth>} />
            <Route path="/children/:id" element={<RequireAuth><ChildProfilePage /></RequireAuth>} />
            <Route path="/photos" element={<RequireAuth><PhotosPage /></RequireAuth>} />
            <Route path="/books" element={<RequireAuth><BooksListPage /></RequireAuth>} />
            <Route path="/books/:id" element={<RequireAuth><BookEditorPage /></RequireAuth>} />
            <Route path="/settings" element={<RequireAuth><SettingsPage /></RequireAuth>} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}