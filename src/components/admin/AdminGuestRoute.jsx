import React from "react";

import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

export default function AdminGuestRoute({ children }) {
  const { user, isAdmin, loading } = useAuth();

  const location = useLocation();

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

  if (user && isAdmin === true) {
    const from = location.state?.from;

    const pathname = from?.pathname;

    // Only allow internal admin destinations
    const isValidAdminPath =
      typeof pathname === "string" &&
      (pathname === "/admin" || pathname.startsWith("/admin/")) &&
      pathname.replace(/\/+$/, "").toLowerCase() !== "/admin/login" &&
      !pathname.includes("\\") &&
      !pathname.split("/").some((part) => part === ".." || part === ".");

    const destination = isValidAdminPath
      ? {
          pathname,
          search: from.search || "",
          hash: from.hash || "",
        }
      : "/admin";

    return <Navigate to={destination} replace />;
  }

  return children ?? <Outlet />;
}
