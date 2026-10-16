import { type ReactNode } from "react";
import { Navigate, useLocation, Outlet } from "react-router";
import { useAuth } from "../context/AuthContext";
import { PageLoader } from "@/components/common/PageLoader";

export interface AuthGuardProps {
  children?: ReactNode;
}

/**
 * Route guard that requires active ADMIN authentication.
 * Redirects unauthenticated users to /login?redirect=...
 */
export function AuthGuard({ children }: AuthGuardProps) {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <PageLoader />;
  }

  if (!isAuthenticated) {
    const redirectUrl = `${location.pathname}${location.search}`;
    const searchParams = new URLSearchParams();
    if (redirectUrl && redirectUrl !== "/") {
      searchParams.set("redirect", redirectUrl);
    }
    const queryString = searchParams.toString();
    const destination = `/login${queryString ? `?${queryString}` : ""}`;

    return <Navigate to={destination} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
}
