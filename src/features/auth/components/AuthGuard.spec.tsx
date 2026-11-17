import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router";
import * as AuthContextModule from "../context/AuthContext";
import { AuthGuard } from "./AuthGuard";
import { PublicOnlyGuard } from "./PublicOnlyGuard";

describe("AuthGuard & PublicOnlyGuard", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("AuthGuard", () => {
    it("renders page loader while authentication is loading", () => {
      vi.spyOn(AuthContextModule, "useAuth").mockReturnValue({
        user: null,
        isAuthenticated: false,
        isLoading: true,
        login: vi.fn(),
        logout: vi.fn(),
      });

      render(
        <MemoryRouter initialEntries={["/orders"]}>
          <AuthGuard>
            <div>Protected Content</div>
          </AuthGuard>
        </MemoryRouter>
      );

      expect(screen.getByTestId("page-loader")).toBeInTheDocument();
      expect(screen.queryByText("Protected Content")).not.toBeInTheDocument();
    });

    it("redirects unauthenticated user to /login with redirect query param", () => {
      vi.spyOn(AuthContextModule, "useAuth").mockReturnValue({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        login: vi.fn(),
        logout: vi.fn(),
      });

      render(
        <MemoryRouter initialEntries={["/inventory?status=LOW"]}>
          <Routes>
            <Route
              path="/inventory"
              element={
                <AuthGuard>
                  <div>Inventory Page</div>
                </AuthGuard>
              }
            />
            <Route path="/login" element={<div>Login Page Target</div>} />
          </Routes>
        </MemoryRouter>
      );

      expect(screen.queryByText("Inventory Page")).not.toBeInTheDocument();
      expect(screen.getByText("Login Page Target")).toBeInTheDocument();
    });

    it("renders children when user is authenticated with ADMIN role", () => {
      vi.spyOn(AuthContextModule, "useAuth").mockReturnValue({
        user: {
          id: "admin-1",
          roles: [{ id: "r1", name: "ADMIN" }],
          permissions: [],
          email: "admin@ecom.local",
        },
        isAuthenticated: true,
        isLoading: false,
        login: vi.fn(),
        logout: vi.fn(),
      });

      render(
        <MemoryRouter initialEntries={["/dashboard"]}>
          <AuthGuard>
            <div>Admin Dashboard Content</div>
          </AuthGuard>
        </MemoryRouter>
      );

      expect(screen.getByText("Admin Dashboard Content")).toBeInTheDocument();
    });
  });

  describe("PublicOnlyGuard", () => {
    it("renders public children when user is NOT authenticated", () => {
      vi.spyOn(AuthContextModule, "useAuth").mockReturnValue({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        login: vi.fn(),
        logout: vi.fn(),
      });

      render(
        <MemoryRouter initialEntries={["/login"]}>
          <PublicOnlyGuard>
            <div>Public Login Form</div>
          </PublicOnlyGuard>
        </MemoryRouter>
      );

      expect(screen.getByText("Public Login Form")).toBeInTheDocument();
    });

    it("redirects authenticated admin away from /login to root dashboard", () => {
      vi.spyOn(AuthContextModule, "useAuth").mockReturnValue({
        user: {
          id: "admin-1",
          roles: [{ id: "r1", name: "ADMIN" }],
          permissions: [],
          email: "admin@ecom.local",
        },
        isAuthenticated: true,
        isLoading: false,
        login: vi.fn(),
        logout: vi.fn(),
      });

      render(
        <MemoryRouter initialEntries={["/login"]}>
          <Routes>
            <Route
              path="/login"
              element={
                <PublicOnlyGuard>
                  <div>Public Login Form</div>
                </PublicOnlyGuard>
              }
            />
            <Route path="/" element={<div>Dashboard Root Target</div>} />
          </Routes>
        </MemoryRouter>
      );

      expect(screen.queryByText("Public Login Form")).not.toBeInTheDocument();
      expect(screen.getByText("Dashboard Root Target")).toBeInTheDocument();
    });
  });
});
