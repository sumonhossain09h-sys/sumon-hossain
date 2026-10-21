import React from 'react';
import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuth = localStorage.getItem("isAdminAuth") === "true";
  
  if (!isAuth) {
    return <Navigate to="/admin" replace />;
  }

  return <>{children}</>;
}
