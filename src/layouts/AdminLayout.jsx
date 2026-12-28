import React, { useState } from "react";

import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  LayoutDashboard,
  Package,
  PlusCircle,
  ExternalLink,
  Menu,
  X,
  ShieldCheck,
  LogOut,
  Tags,
  Loader2,
} from "lucide-react";

import ScrollToTop from "../components/common/ScrollToTop";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  {
    name: "Dashboard",
    to: "/admin",
    icon: LayoutDashboard,
    end: true,
  },
  {
    name: "Products Portfolio",
    to: "/admin/products",
    icon: Package,
    end: true,
  },
  {
    name: "Add Product",
    to: "/admin/products/new",
    icon: PlusCircle,
    end: true,
  },
  {
    name: "Categories",
    to: "/admin/categories",
    icon: Tags,
    end: true,
  },
];

export default function AdminLayout() {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const location = useLocation();
  const navigate = useNavigate();

  const { user, logout } = useAuth();

  // Handle administrator logout
  const handleLogout = async () => {
    if (loggingOut) return;

    setLogoutError("");
    setLoggingOut(true);

    try {
      await logout();

      setIsMobileOpen(false);

      navigate("/admin/login", {
        replace: true,
      });
    } catch (err) {
      console.error("Logout error:", err);

      setLogoutError("Unable to sign out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  // Generate readable page title
  const getPageTitle = () => {
    const pathname = location.pathname;

    if (pathname === "/admin" || pathname === "/admin/") {
      return "Dashboard";
    }

    if (pathname === "/admin/products") {
      return "Products Portfolio";
    }

    if (pathname === "/admin/products/new") {
      return "Add Product";
    }

    if (pathname.startsWith("/admin/products/") && pathname.endsWith("/edit")) {
      return "Edit Product";
    }

    if (pathname === "/admin/categories") {
      return "Categories";
    }

    return "Admin Panel";
  };

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#29251F] flex flex-col md:flex-row font-sans">
      <ScrollToTop />

      {/* ========================================
          MOBILE TOP HEADER
      ======================================== */}

      <div className="md:hidden bg-[#281A10] text-[#F7F5F0] px-4 py-3 flex items-center justify-between sticky top-0 z-40 border-b border-[#3B281B]">
        <div className="flex items-center gap-2">
          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setIsMobileOpen((previous) => !previous)}
            className="p-1.5 -ml-1 text-[#E8E3D9] hover:text-white"
            aria-label="Toggle admin sidebar"
            aria-expanded={isMobileOpen}
            aria-controls="admin-sidebar"
          >
            {isMobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>

          {/* Mobile Brand */}
          <span className="font-serif text-lg tracking-tight font-semibold text-white">
            Buddha
            <span className="text-[#B69A63] italic font-normal">Home</span>
            <span className="ml-1.5 text-[10px] font-sans uppercase tracking-widest text-[#B69A63] bg-[#76501F]/40 px-1.5 py-0.5 rounded-xs">
              Admin
            </span>
          </span>
        </div>

        {/* Public Store Link */}
        <Link
          to="/"
          className="inline-flex items-center gap-1 text-xs text-[#E8E3D9]/80 hover:text-white"
          title="Back to Public Store"
        >
          <span>Store</span>

          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* ========================================
          ADMIN SIDEBAR
      ======================================== */}

      <aside
        id="admin-sidebar"
        className={`fixed md:sticky top-0 h-dvh z-50 md:z-30 w-64 shrink-0 bg-[#281A10] text-[#E8E3D9] flex flex-col border-r border-[#3B281B] transition-transform duration-200 ease-in-out ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        {/* Sidebar Brand Area */}
        <div className="p-6 border-b border-[#3B281B] flex items-center justify-between shrink-0">
          <div>
            <Link
              to="/admin"
              onClick={() => setIsMobileOpen(false)}
              className="block"
            >
              <span className="font-serif text-2xl tracking-tight font-semibold text-white">
                Buddha
                <span className="text-[#B69A63] italic font-normal">Home</span>
              </span>
            </Link>

            <span className="inline-flex items-center gap-1 mt-1 text-[10px] uppercase tracking-wider text-[#B69A63] font-semibold bg-[#76501F]/30 px-2 py-0.5 rounded-xs">
              <ShieldCheck className="w-3 h-3" />
              Studio Admin
            </span>
          </div>

          {/* Close Mobile Sidebar */}
          <button
            type="button"
            onClick={() => setIsMobileOpen(false)}
            className="md:hidden p-1 text-[#E8E3D9] hover:text-white"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ========================================
            NAVIGATION LINKS
        ======================================== */}

        <nav
          className="flex-1 min-h-0 p-4 space-y-1.5 overflow-y-auto overscroll-contain"
          aria-label="Administrator navigation"
        >
          <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B69A63]/80 mb-2">
            Management
          </p>

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setIsMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[#76501F] text-white shadow-xs font-semibold"
                      : "text-[#E8E3D9]/80 hover:bg-[#3B281B] hover:text-white"
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />

                <span>{item.name}</span>
              </NavLink>
            );
          })}

          {/* Shortcuts */}
          <div className="pt-6">
            <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B69A63]/80 mb-2">
              Shortcuts
            </p>

            <Link
              to="/"
              onClick={() => setIsMobileOpen(false)}
              className="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm text-[#E8E3D9]/80 hover:bg-[#3B281B] hover:text-white transition-colors group"
            >
              <span className="flex items-center gap-2">
                <ExternalLink className="w-4 h-4 text-[#B69A63]" />

                <span>View Public Store</span>
              </span>

              <span className="text-xs text-[#B69A63] opacity-0 group-hover:opacity-100 transition-opacity">
                ↗
              </span>
            </Link>
          </div>
        </nav>

        {/* ========================================
            AUTHENTICATED ADMIN & LOGOUT
        ======================================== */}

        <div className="p-4 border-t border-[#3B281B] bg-[#21150C]/80 text-xs text-[#E8E3D9]/80 space-y-3 shrink-0">
          {/* Admin Profile */}
          <div className="flex items-center gap-2">
            {/* User Avatar */}
            <div className="w-8 h-8 rounded-full bg-[#76501F]/40 border border-[#76501F] flex items-center justify-center text-[#B69A63] shrink-0 font-bold text-xs">
              {user?.email ? user.email.charAt(0).toUpperCase() : "A"}
            </div>

            {/* User Details */}
            <div className="truncate flex-1">
              <span
                className="block font-medium text-white truncate text-[11px]"
                title={user?.email || "Administrator"}
              >
                {user?.email || "Administrator"}
              </span>

              <span className="text-[10px] text-[#B69A63] block">
                Authorized Administrator
              </span>
            </div>
          </div>

          {/* Logout Error Notification */}
          {logoutError && (
            <div
              role="alert"
              className="p-2 bg-rose-900/30 border border-rose-800/50 rounded-sm text-[11px] text-rose-200 leading-relaxed"
            >
              {logoutError}
            </div>
          )}

          {/* Sign Out Button */}
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            aria-busy={loggingOut}
            className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 bg-[#3B281B] hover:bg-rose-900/60 text-[#E8E3D9] hover:text-white rounded-sm text-[11px] font-semibold tracking-wider uppercase transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loggingOut ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />

                <span>Signing Out...</span>
              </>
            ) : (
              <>
                <LogOut className="w-3.5 h-3.5" />

                <span>Sign Out</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* ========================================
          MOBILE SIDEBAR BACKDROP
      ======================================== */}

      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-[#281A10]/70 z-40 md:hidden backdrop-blur-xs"
          onClick={() => setIsMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* ========================================
          MAIN CONTENT AREA
      ======================================== */}

      <main className="flex-1 min-w-0">
        {/* Desktop Header */}
        <header className="hidden md:flex items-center justify-between px-8 py-4 bg-white border-b border-[#E8E3D9]">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-[#777166]">
            <Link
              to="/admin"
              className="hover:text-[#76501F] transition-colors"
            >
              BuddhaHome Admin
            </Link>

            <span>/</span>

            <span className="text-[#281A10] font-semibold">
              {getPageTitle()}
            </span>
          </div>

          {/* Header Actions */}
          <div className="flex items-center gap-4">
            {/* Authenticated Session Badge */}
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 border border-emerald-200 rounded-full text-[11px] font-medium text-emerald-800">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />

              <span>Admin Session</span>
            </span>

            {/* Public Store */}
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#76501F] hover:text-[#281A10] transition-colors"
            >
              <span>Public Store</span>

              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        {/* ========================================
            NESTED ADMIN PAGE CONTENT
        ======================================== */}

        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
