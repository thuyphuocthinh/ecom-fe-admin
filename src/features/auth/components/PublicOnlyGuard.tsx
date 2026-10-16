import { type ReactNode } from "react";
import { Navigate, useSearchParams, Outlet } from "react-router";
import { useAuth } from "../context/AuthContext";
import { PageLoader } from "@/components/common/PageLoader";

export interface PublicOnlyGuardProps {
  children?: ReactNode;
}

/**
 * Route guard that redirects already authenticated users back to the dashboard or redirect target.
 */
export function PublicOnlyGuard({ children }: PublicOnlyGuardProps) {
  const { isAuthenticated, isLoading } = useAuth();
  const [searchParams] = useSearchParams();

  if (isLoading) {
    return <PageLoader />;
  }

  if (isAuthenticated) {
    const redirectTarget = searchParams.get("redirect") || "/";
    return <Navigate to={redirectTarget} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
}
