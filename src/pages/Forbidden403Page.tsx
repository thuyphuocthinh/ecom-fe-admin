import { Link } from "react-router";
import { Button } from "@/components/ui";

export function Forbidden403Page() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
      <div className="w-16 h-16 rounded-full bg-[var(--danger-subtle)] text-[var(--danger)] flex items-center justify-center mb-4">
        <svg
          className="w-8 h-8"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          />
        </svg>
      </div>
      <h1 className="text-3xl font-bold tracking-tight text-[var(--fg)] mb-2">
        403 - Không Có Quyền Truy Cập
      </h1>
      <p className="text-[var(--muted)] max-w-md mb-6">
        Tài khoản của bạn không có quyền hạn cần thiết để truy cập tài nguyên này.
        Vui lòng liên hệ với quản trị viên nếu bạn nghĩ đây là sự nhầm lẫn.
      </p>
      <Link to="/">
        <Button variant="primary">Trở về Trang chủ</Button>
      </Link>
    </div>
  );
}
