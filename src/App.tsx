import { BrowserRouter, Routes, Route } from "react-router";
import { AdminUIProvider } from "@/context/AdminUIContext";
import { AdminLayout } from "@/layouts/AdminLayout";
import { PlaceholderPage } from "@/pages/PlaceholderPage";

export function App() {
  return (
    <AdminUIProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AdminLayout />}>
            <Route
              index
              element={
                <PlaceholderPage
                  title="Bảng điều khiển (Dashboard)"
                  description="Tổng quan doanh thu, đơn hàng và các chỉ số hoạt động hệ thống"
                />
              }
            />
            <Route
              path="orders"
              element={
                <PlaceholderPage
                  title="Quản lý Đơn hàng (Orders)"
                  description="Theo dõi đơn hàng, trạng thái thanh toán và điều phối vận chuyển"
                />
              }
            />
            <Route
              path="products"
              element={
                <PlaceholderPage
                  title="Sản phẩm & Biến thể (Products & SKUs)"
                  description="Quản lý danh mục sản phẩm, biến thể, giá bán và xuất bản"
                />
              }
            />
            <Route
              path="categories"
              element={
                <PlaceholderPage
                  title="Cây Danh mục Sản phẩm"
                  description="Phân cấp danh mục cha - con và điều hướng di chuyển nhánh"
                />
              }
            />
            <Route
              path="inventory"
              element={
                <PlaceholderPage
                  title="Quản lý Kho hàng (Inventory)"
                  description="Kiểm soát số lượng tồn kho thực tế, số lượng giữ chỗ và cảnh báo hết hàng"
                />
              }
            />
            <Route
              path="users"
              element={
                <PlaceholderPage
                  title="Khách hàng & Khóa tài khoản"
                  description="Quản lý thông tin khách hàng, phân quyền và khóa tài khoản gian lận"
                />
              }
            />
            <Route
              path="settings"
              element={
                <PlaceholderPage
                  title="Cấu hình & Kết nối API"
                  description="Cài đặt kết nối NestJS backend, Admin Token và chế độ dữ liệu"
                />
              }
            />
            <Route
              path="*"
              element={
                <PlaceholderPage
                  title="Không tìm thấy trang"
                  description="Trang bạn tìm kiếm không tồn tại trong hệ thống quản trị"
                />
              }
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </AdminUIProvider>
  );
}

export default App;
