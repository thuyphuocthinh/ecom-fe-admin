# Lessons: 04-admin-catalog-products

> Lessons learned from earlier work on this feature, added by `speckit-ai done`. Read them before changing the feature.

## 2026-10-16 · 04-admin-catalog-products

- Việc tích hợp inline edit cho giá SKU trong bảng modal giúp giảm thao tác của quản trị viên so với việc phải mở thêm một prompt dialog rời, đồng thời giữ UI gọn gàng và phản hồi nhanh chóng.

## 2026-11-13 · admin-details-and-image-improvements

- Việc xây dựng các UI Primitive dùng chung như `Drawer.tsx` và `Modal.tsx` ngay từ đầu giúp toàn bộ các màn hình chi tiết (User, Order, Product, SKU) có giao diện đồng bộ, nhất quán và loại bỏ triệt để mã nguồn thừa lặp lại.
- Cơ chế micro-phasing và delta preview giúp kiểm soát rủi ro ở mức tối đa, đảm bảo từng thay đổi nhỏ đều được đối chiếu và xác minh qua typecheck và unit tests trước khi bước sang giai đoạn tiếp theo.

## 2026-11-13 · admin-cloudinary-media-and-sku-images

- Việc tạo một UI Primitive độc lập như `ImageUpload` không nên phụ thuộc trực tiếp vào các React Query mutation hook của một feature cụ thể, mà nên quản lý state tải lên cục bộ và nhận handler upload qua props hoặc gọi API trực tiếp. Điều này giúp primitive có thể được tái sử dụng ở bất kỳ đâu mà không gây lỗi thiếu context provider trong test.
- Xử lý kiểm tra Magic Bytes cho ảnh nhị phân ở backend là giải pháp an toàn và bảo mật cao hơn nhiều so với việc chỉ tin tưởng `file.mimetype` do client gửi lên.
