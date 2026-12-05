// What the admin reads when a call fails: one friendly Vietnamese sentence per backend error code, no
// error codes in it. The backend's own English sentence stays in ApiError.message for the logs, and is
// added to the sentence only for the few codes whose detail the admin needs to act (see DETAILED_CODES).

export interface ErrorInfo {
  status: number;
  /** The backend's own sentence (English) */
  message?: string;
  code: string;
  retryAfterSeconds?: number;
  errors?: unknown;
  traceId?: string;
}

const STOCK =
  "Một số sản phẩm không còn đủ hàng. Hãy giảm số lượng hoặc bỏ sản phẩm đó khỏi giỏ.";
const REGISTRATION_EXPIRED =
  "Phiên đăng ký đã hết hạn hoặc đã thay đổi. Hãy đăng ký lại.";
const RELOAD_AND_RETRY =
  "Không gửi được yêu cầu. Hãy tải lại trang rồi thử lại.";
const SOON = "Hãy thử lại sau ít giây.";

/** Messages by the backend's error code. A code that is not here gets the sentence for its HTTP status. */
export const MESSAGES: Record<string, string> = {
  // Shared
  "SYS-001": "Hệ thống đang gặp sự cố. Hãy thử lại sau.",
  "SYS-002": `Hệ thống đang xử lý một yêu cầu khác của bạn. ${SOON}`,
  "VAL-001": "Thông tin chưa hợp lệ. Hãy kiểm tra lại rồi thử lại.",

  // Sign in, register, sessions
  "AUTH-000": "Yêu cầu chưa hợp lệ, hãy kiểm tra lại.",
  "AUTH-001": "Email hoặc mật khẩu chưa đúng.",
  "AUTH-002": "Phiên đăng nhập đã hết hạn, hãy đăng nhập lại.",
  "AUTH-003": "Phiên đăng nhập không còn hiệu lực, hãy đăng nhập lại.",
  "AUTH-004": "Bạn cần đăng nhập để tiếp tục.",
  "AUTH-005": "Bạn không có quyền thực hiện việc này.",
  "AUTH-006": "Bạn thao tác quá nhanh. Hãy thử lại sau ít phút.",
  "AUTH-007": "Không tìm thấy thiết bị đăng nhập này.",
  "AUTH-008": "Mã chưa đúng hoặc đã hết hạn.",
  "AUTH-009": REGISTRATION_EXPIRED,
  "AUTH-010": "Mật khẩu này quá dễ đoán, hãy chọn mật khẩu khác.",
  "AUTH-011": REGISTRATION_EXPIRED,
  "AUTH-012": "Mật khẩu hiện tại chưa đúng.",
  "AUTH-013": "Mật khẩu vừa được thay đổi ở nơi khác. Hãy thử lại.",
  "AUTH-014": "Không đăng nhập được bằng Google. Hãy thử lại.",
  "AUTH-015": "Email của tài khoản Google này chưa được xác minh.",
  "AUTH-016": "Tài khoản này đã liên kết với một tài khoản Google khác.",
  "AUTH-017": "Đây là cách đăng nhập duy nhất của tài khoản nên không thể gỡ.",
  "AUTH-018": "Đăng nhập bằng Google hiện chưa dùng được.",
  "AUTH-019": "Chưa có tài khoản Google nào được liên kết.",
  "AUTH-020": "Tài khoản này đã bị tạm khóa. Vui lòng liên hệ hỗ trợ.",
  "AUTH-029": "Vui lòng hoàn tất xác minh bảo mật trước khi tiếp tục.",
  "AUTH-030": "Xác minh bảo mật chưa hợp lệ hoặc đã hết hạn. Hãy thử lại.",
  "AUTH-031": "Hệ thống xác minh bảo mật tạm thời bận. Hãy thử lại sau ít giây.",

  // Product images
  "STO-001": "Chưa tải ảnh lên được: dịch vụ lưu ảnh chưa được cấu hình.",
  "STO-002": "Chưa lưu được ảnh. Hãy thử lại sau.",
  "STO-003": "Không đọc được tệp này như một ảnh. Hãy chọn ảnh JPEG, PNG hoặc WebP.",

  // Account, addresses, locations
  "USR-000": "Thông tin tài khoản chưa hợp lệ.",
  "USR-001": "Không tìm thấy tài khoản này.",
  "USR-002": "Email này đã có tài khoản. Hãy đăng nhập.",
  "USR-003": "Ảnh đại diện phải là ảnh JPEG, PNG hoặc WebP và không quá 2 MB.",
  "USR-006": "Tên hiển thị phải từ 1 đến 100 ký tự.",
  "ADDR-000": "Địa chỉ chưa hợp lệ.",
  "ADDR-001": "Không tìm thấy địa chỉ này.",
  "ADDR-002": "Bạn chỉ lưu được tối đa 10 địa chỉ. Hãy xóa bớt một địa chỉ cũ.",
  "ADDR-003": "Địa chỉ chưa hợp lệ. Hãy kiểm tra lại tỉnh, phường và số nhà.",
  "LOC-001": "Không tìm thấy tỉnh hoặc thành phố này.",
  "LOC-002": "Không tìm thấy phường hoặc xã này.",

  // Catalog: products, SKUs and categories (the admin meets all of them, the customer a few)
  "CAT-000": "Yêu cầu về sản phẩm hoặc danh mục chưa hợp lệ.",
  "CAT-001": "Cây danh mục đã đạt độ sâu tối đa, không thêm được cấp nữa.",
  "CAT-002":
    "Biến thể này trùng thuộc tính với một biến thể khác của sản phẩm. Hãy đổi thuộc tính (ví dụ màu sắc hoặc kích cỡ).",
  "CAT-003": "Sản phẩm cần ít nhất một biến thể có giá thì mới đăng bán được.",
  "CAT-004": "Danh mục này đang có danh mục con nên không thêm sản phẩm trực tiếp vào được.",
  "CAT-005": "Không tìm thấy danh mục này.",
  "CAT-006": "Giá không được âm.",
  "CAT-007": "Không đăng bán được: có biến thể giá bằng 0 hoặc âm.",
  "CAT-008": "Không thể chuyển danh mục vào chính nó.",
  "CAT-009": "Không thể chuyển danh mục vào một danh mục con của nó.",
  "CAT-011":
    "Danh mục đang có sản phẩm nên chưa xóa được. Hãy chuyển sản phẩm sang danh mục khác trước.",
  "CAT-012": "Không tìm thấy biến thể (SKU) này.",
  "CAT-013": "Danh mục đang có danh mục con nên chưa xóa được.",
  "CAT-014": "Sản phẩm vừa được người khác sửa. Hãy tải lại trang rồi thử lại.",
  "CAT-015": "Thuộc tính của biến thể phải có cả tên và giá trị.",
  "CAT-010": "Không tìm thấy sản phẩm này.",
  "CAT-017":
    "Không tìm được với tổ hợp bộ lọc này. Hãy bớt bộ lọc hoặc đổi cách tìm.",
  "CAT-018": "Giá gốc phải lớn hơn giá bán.",

  // Cart
  "CART-000": "Giỏ hàng chưa xử lý được yêu cầu này.",
  "CART-001": "Giỏ hàng chỉ chứa được tối đa 50 sản phẩm khác nhau.",
  "CART-002": "Mỗi sản phẩm chỉ mua được tối đa 99 cái.",
  "CART-003": "Sản phẩm này hiện không còn bán.",
  "CART-004": "Sản phẩm này không còn trong giỏ hàng.",
  "CART-005": "Giỏ hàng tạm thời chưa dùng được. Hãy thử lại sau.",

  // Orders
  "ORD-000": "Đơn hàng chưa xử lý được yêu cầu này.",
  "ORD-001": STOCK,
  "ORD-002": "Không tìm thấy đơn hàng này.",
  "ORD-003": "Giỏ hàng của bạn đang trống.",
  "ORD-004":
    "Một số sản phẩm trong giỏ không còn bán. Hãy bỏ chúng khỏi giỏ rồi đặt lại.",
  "ORD-005": RELOAD_AND_RETRY,
  "ORD-006":
    "Không thực hiện được việc này với đơn hàng ở trạng thái hiện tại.",

  // Payments
  "PAY-000": "Thanh toán chưa xử lý được yêu cầu này.",
  "PAY-001": RELOAD_AND_RETRY,
  "PAY-002": "Đơn hàng này thanh toán khi nhận hàng, không cần trả trước.",
  "PAY-003":
    "Đơn hàng này hiện chưa thanh toán được: đơn không còn chờ thanh toán hoặc đang có một giao dịch khác.",
  "PAY-004": "Đơn hàng này đã dùng hết số lần thanh toán. Hãy đặt đơn mới.",
  "PAY-005": "Đã hết thời gian thanh toán cho đơn này. Hãy đặt đơn mới.",
  "PAY-006": "Cổng thanh toán đang tạm gián đoạn. Hãy thử lại sau ít phút.",

  // Stock
  "INV-001": STOCK,
  "INV-002": "Yêu cầu giữ hàng chưa hợp lệ. Hãy thử lại.",
  "INV-003": "Đơn hàng này chưa được giữ hàng.",
  "INV-004": `Đơn hàng đang được xử lý. ${SOON}`,
  "INV-005": "Hàng giữ cho đơn này đã thay đổi. Hãy đặt đơn mới.",
  "INV-006": "Hàng giữ cho đơn này đã được trả lại. Hãy đặt đơn mới.",
  "INV-007": "Kho hàng tạm thời chưa dùng được. Hãy thử lại sau.",
  "INV-008": "Không thực hiện được việc này với đơn hàng hiện tại.",
  "INV-009": "Không thể gia hạn thời gian giữ hàng cho đơn này.",
  "INV-010": "Biến thể sản phẩm (SKU) không tồn tại.",
  "INV-011":
    "Tồn kho không được thấp hơn số hàng đang giữ cho các đơn, kể cả đơn khách đang đặt.",

  // Vouchers
  "VOU-000": "Yêu cầu voucher chưa hợp lệ.",
  "VOU-001": "Mã voucher không tồn tại trên hệ thống.",
  "VOU-002": "Voucher hiện không hoạt động.",
  "VOU-003": "Voucher không áp dụng được cho đơn này.",
  "VOU-004": "Voucher đã hết lượt sử dụng.",
  "VOU-005": "Bạn đã dùng hết số lượt cho phép của voucher này.",
  "VOU-006": "Đơn này đã dùng một voucher khác.",
  "VOU-007": "Voucher tạm thời chưa dùng được. Hãy thử lại sau.",
  "VOU-008": "Mã voucher này đã tồn tại, vui lòng chọn mã khác.",
  "VOU-009": "Không thể xóa voucher đã phát sinh đơn hàng. Bạn có thể tạm ngưng voucher này.",
  "VOU-010": "Thiết lập voucher chưa hợp lệ.",

  // Auth additions
  "AUTH-021": "Không thể khóa tài khoản của một Quản trị viên.",
  "AUTH-022": "Bạn không thể tự hạ quyền Quản trị viên của chính tài khoản này.",
  "AUTH-023": "Không thể hạ quyền của một Quản trị viên qua giao diện này.",

  // Database Backups
  "BACKUP-001": "Đang có một phiên sao lưu khác đang chạy. Vui lòng đợi hoàn tất trước khi tạo mới.",
  "BACKUP-002": "Không tìm thấy bản sao lưu này.",
  "BACKUP-003": "Không thể tải xuống bản sao lưu chưa hoàn tất.",
  "BACKUP-004": "Không thể xóa bản sao lưu đang trong tiến trình thực hiện.",

  // AI Assistant
  "AI-001": "Không thể kết nối tới trợ lý AI lúc này. Hãy thử lại sau.",
  "AI-002": "Trợ lý AI phản hồi quá chậm. Hãy thử lại.",
  "AI-003": "Phiên trò chuyện AI không hợp lệ hoặc đã hết hạn. Hãy bắt đầu lại.",
  "AI-004": "Bạn không có quyền truy cập trợ lý của phân hệ này.",
  "AI-005": "Tài khoản hiện tại không đủ quyền để thực hiện thao tác AI.",
  "AI-006": "Tin nhắn chưa hợp lệ. Hãy kiểm tra lại nội dung và thử lại.",
  "AI-007": "Trợ lý AI tạm thời quá tải. Hãy thử lại sau ít phút.",
  "AI-008": "Không đọc được phản hồi từ trợ lý AI. Hãy thử lại.",
  "AI-009":
    "Tệp tài liệu không hợp lệ (chỉ hỗ trợ .pdf, .md, .txt tối đa 10 MB).",
  "AI-010":
    "Không trích xuất được chữ từ tệp PDF (có thể là bản scan ảnh). Hãy dùng PDF có text layer hoặc file .md/.txt.",
  "AI-011": "Không tìm thấy tài liệu tri thức này.",
  "AI-012": "Không tìm thấy phiên trò chuyện AI này.",

  // Customer Support Tickets
  "SUP-000": "Dữ liệu phiếu hỗ trợ chưa hợp lệ. Hãy kiểm tra lại.",
  "SUP-001": "Không tìm thấy phiếu hỗ trợ này.",
  "SUP-002": "Bạn không có quyền truy cập phiếu hỗ trợ này.",
  "SUP-003": "Phiếu hỗ trợ này đã đóng, không thể thao tác thêm.",
  "SUP-004": "Không thể chuyển sang trạng thái này từ trạng thái hiện tại.",
  "SUP-005": "Phiếu hỗ trợ đã được nhân viên khác nhận xử lý.",
  "SUP-006": "Phiếu hỗ trợ vừa được cập nhật bởi người khác. Đã tải lại dữ liệu mới nhất.",

  // Notifications
  "NTF-000": "Dữ liệu thông báo chưa hợp lệ. Hãy kiểm tra lại.",
  "NTF-001": "Thông báo này không còn tồn tại.",
  "NTF-002": "Không thể gửi thông báo cho voucher đang tạm ngưng hoặc đã hết hạn.",
  "NTF-003": "Thông báo cho voucher này vừa được gửi gần đây. Hãy chờ ít phút trước khi gửi lại.",
};

/** Why the backend refused a password (AUTH-010), as `errors.reason` says. */
const WEAK_PASSWORD_REASONS: Record<string, string> = {
  COMMON: "Mật khẩu này quá phổ biến, hãy chọn mật khẩu khác.",
  REPEATED_OR_SEQUENTIAL:
    "Mật khẩu không được là chuỗi lặp hoặc dãy liên tiếp.",
  CONTAINS_EMAIL: "Mật khẩu không được chứa email của bạn.",
  CONTAINS_APP_NAME: "Mật khẩu không được chứa tên cửa hàng.",
};

/**
 * Codes whose English sentence from the backend says exactly what to fix (which rule of a voucher, how
 * many units are held), so it is added after our own sentence. Validation errors list their fields.
 */
const DETAILED_CODES = new Set(["VOU-010", "INV-011", "VAL-001"]);

function detailFor(error: ErrorInfo): string | undefined {
  if (!DETAILED_CODES.has(error.code)) return undefined;
  if (error.code === "VAL-001") {
    const fields = Array.isArray(error.errors)
      ? error.errors.filter((e): e is string => typeof e === "string")
      : [];
    return fields.length > 0 ? fields.slice(0, 3).join("; ") : undefined;
  }
  return error.message?.trim() || undefined;
}

const NETWORK = "Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.";
const BAD_RESPONSE = "Hệ thống trả về dữ liệu không đọc được. Hãy thử lại sau.";

/** The sentence for a status when the code has none of its own. */
function byStatus(status: number): string {
  if (status === 503) {
    return "Hệ thống đang bảo trì để nâng cấp định kỳ. Vui lòng quay lại sau ít phút.";
  }
  if (status >= 500) return "Hệ thống đang bận, hãy thử lại sau.";
  switch (status) {
    case 400:
      return "Yêu cầu chưa hợp lệ, hãy kiểm tra lại.";
    case 401:
      return "Bạn cần đăng nhập để tiếp tục.";
    case 403:
      return "Bạn không có quyền thực hiện việc này.";
    case 404:
      return "Không tìm thấy nội dung bạn cần.";
    case 409:
      return "Thao tác bị xung đột, hãy thử lại.";
    case 413:
      return "Tệp tải lên vượt quá dung lượng cho phép (tối đa 10 MB).";
    default:
      return "Chưa thực hiện được yêu cầu này. Hãy thử lại.";
  }
}

function tooFast(retryAfterSeconds?: number): string {
  if (!retryAfterSeconds || retryAfterSeconds <= 0)
    return "Bạn thao tác quá nhanh. Hãy thử lại sau ít phút.";
  if (retryAfterSeconds < 60)
    return `Bạn thao tác quá nhanh. Thử lại sau ${Math.ceil(retryAfterSeconds)} giây.`;
  return `Bạn thao tác quá nhanh. Thử lại sau ${Math.ceil(retryAfterSeconds / 60)} phút.`;
}

function weakPasswordReason(errors: unknown): string | undefined {
  const reason = (errors as { reason?: unknown } | null | undefined)?.reason;
  return typeof reason === "string" ? WEAK_PASSWORD_REASONS[reason] : undefined;
}

/** The sentence a customer reads for a failed call. Pure: the same error always gives the same words. */
export function userMessageFor(error: ErrorInfo): string {
  if (error.code === "NETWORK") return NETWORK;
  if (error.code === "BAD_RESPONSE") return BAD_RESPONSE;
  if (error.status === 429) return tooFast(error.retryAfterSeconds);

  const known =
    error.code === "AUTH-010"
      ? (weakPasswordReason(error.errors) ?? MESSAGES[error.code])
      : MESSAGES[error.code];
  const base = known ?? byStatus(error.status);
  const detail = detailFor(error);
  const message = detail ? `${base} (${detail})` : base;

  // A reference the customer can read out to support, only when the fault is ours or unknown
  const unknownOrServerFault = known === undefined || error.status >= 500;
  return unknownOrServerFault && error.traceId
    ? `${message} Mã tham chiếu: ${error.traceId}`
    : message;
}
