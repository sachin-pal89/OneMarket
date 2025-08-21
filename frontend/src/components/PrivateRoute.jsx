import React from 'react'
import { useSelector } from 'react-redux'
import { Navigate, Outlet, useLocation } from 'react-router-dom';

const PrivateRoute = ({ publicPage = false, adminOnly = false }) => {
  const { user } = useSelector((s) => s.auth);
  // fallback to localStorage if Redux is empty (no hydration step)
  const storedUser = !user ? JSON.parse(localStorage.getItem("user") || "null") : null;
  const authUser = user || storedUser;

  const isAdmin = !!authUser?.roles?.includes("ROLE_ADMIN");
  const isSeller = !!authUser?.roles?.includes("ROLE_SELLER");
  const location = useLocation();

  // Public-only pages (login/register): kick out signed-in users
  if (publicPage) {
    return authUser ? <Navigate to="/" replace /> : <Outlet />;
  }

  // For all private pages, require a user
  if (!authUser) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // Admin-only pages
  if (adminOnly) {
    if (isAdmin) return <Outlet />;

    // optional seller allowance
    if (isSeller) {
      const sellerAllowed = ["/admin/orders", "/admin/products"].some((p) =>
        location.pathname.startsWith(p)
      );
      return sellerAllowed ? <Outlet /> : <Navigate to="/" replace />;
    }
    return <Navigate to="/" replace />;
  }

  // Regular signed-in routes (e.g., /checkout)
  return <Outlet />;
};

export default PrivateRoute