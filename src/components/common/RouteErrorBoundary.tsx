import { Component, type ErrorInfo, type ReactNode } from "react";
import { Icon } from "./Icon";
import { Button } from "@/components/ui/Button";

export interface RouteErrorBoundaryProps {
  children?: ReactNode;
  fallback?: ReactNode;
}

interface RouteErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class RouteErrorBoundary extends Component<
  RouteErrorBoundaryProps,
  RouteErrorBoundaryState
> {
  constructor(props: RouteErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): RouteErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("RouteErrorBoundary caught a rendering error:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div
          role="alert"
          className="p-6 max-w-lg mx-auto my-12 bg-[var(--surface)] border border-[var(--line)] rounded-xl shadow-sm text-center space-y-4"
        >
          <div className="w-12 h-12 rounded-full bg-[var(--bad-bg)] text-[var(--bad)] mx-auto flex items-center justify-center">
            <Icon name="alert-triangle" size={24} />
          </div>
          <div>
            <h2 className="text-base font-semibold text-[var(--fg)]">
              Đã xảy ra sự cố khi tải trang này
            </h2>
            <p className="text-xs text-[var(--muted)] mt-1.5 leading-relaxed">
              {this.state.error?.message || "Lỗi không xác định trong quá trình kết xuất dữ liệu."}
            </p>
          </div>
          <div className="pt-2 flex justify-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={this.handleReset}
            >
              Thử lại
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => window.location.reload()}
            >
              Tải lại trang
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
