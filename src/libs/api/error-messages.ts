export interface ErrorInfo {
  status: number;
  code: string;
  retryAfterSeconds?: number;
  errors?: unknown;
  traceId?: string;
}

export const MESSAGES: Record<string, string> = {
  // Shared
  "SYS-001": "Hệ thống đang gặp sự cố. Hãy thử lại sau.",
  "SYS-002": "Hệ thống đang xử lý yêu cầu khác của bạn. Vui lòng chờ ít giây.",
  "VAL-001": "Dữ liệu nhập chưa hợp lệ. Vui lòng kiểm tra lại.",

  // Auth & Admin
  "AUTH-001": "Email hoặc mật khẩu chưa đúng.",
  "AUTH-002": "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.",
  "AUTH-003": "Phiên làm việc không còn hiệu lực.",
  "AUTH-004": "Bạn cần quyền quản trị viên (Admin) để thực hiện thao tác này.",
  "AUTH-005": "Từ chối truy cập. Bạn không có quyền hạn tương ứng.",

  // Catalog Products & Categories
  "CAT-001": "Không tìm thấy sản phẩm này.",
  "CAT-002": "Mã SKU này đã tồn tại trong hệ thống.",
  "CAT-003": "Không thể xóa danh mục đang có sản phẩm hoặc danh mục con.",
  "CAT-004": "Không tìm thấy danh mục được yêu cầu.",

  // Orders & Inventory
  "ORD-001": "Không tìm thấy đơn hàng này.",
  "ORD-002": "Trạng thái đơn hàng không hợp lệ để thực hiện thao tác này.",
  "ORD-003": "Đơn hàng đã được xác nhận hoặc đang vận chuyển.",
  "INV-001": "Tồn kho không đủ để thực hiện yêu cầu xuất hàng.",
};

const STATUS_MESSAGES: Record<number, string> = {
  400: "Yêu cầu không hợp lệ. Vui lòng kiểm tra lại thông tin.",
  401: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
  403: "Bạn không có quyền thực hiện thao tác này.",
  404: "Không tìm thấy dữ liệu yêu cầu.",
  409: "Dữ liệu đã bị thay đổi hoặc trùng lặp với bản ghi khác.",
  422: "Thông tin gửi lên không đáp ứng quy chuẩn.",
  429: "Thao tác quá nhanh, vui lòng chờ trong giây lát.",
  500: "Máy chủ quản trị gặp sự cố nội bộ. Hãy thử lại sau.",
  502: "Cổng kết nối dịch vụ backend không phản hồi.",
  503: "Hệ thống đang bảo trì. Vui lòng quay lại sau.",
};

export function userMessageFor(error: ErrorInfo): string {
  if (error.code && MESSAGES[error.code]) {
    return MESSAGES[error.code];
  }
  return STATUS_MESSAGES[error.status] ?? "Có lỗi xảy ra khi kết nối máy chủ.";
}
