import React from 'react';
import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function AdminRoute({ children }) {
  const { user, isAdmin, loading } = useAuth();
  const location = useLocation();

  // Wait until authentication is verified
  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F5F0] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 rounded-full border-2 border-[#76501F] border-t-transparent animate-spin mb-4" />

        <span className="font-serif text-lg text-[#281A10]">
          BuddhaHome Studio Admin
        </span>

        <span className="text-xs text-[#777166] mt-1">
          Verifying secure administrator session...
        </span>
      </div>
    );
  }

  // Block unauthenticated and unauthorized users
  if (!user || isAdmin !== true) {
    return (
      <Navigate
        to="/admin/login"
        state={{ from: location }}
        replace
      />
    );
  }

  // Allow authenticated administrators only
  return children ?? <Outlet />;
}