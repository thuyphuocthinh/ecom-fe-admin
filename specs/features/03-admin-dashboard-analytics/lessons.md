# Lessons: 03-admin-dashboard-analytics

> Lessons learned from earlier work on this feature, added by `speckit-ai done`. Read them before changing the feature.

## 2026-10-16 · 03-admin-dashboard-analytics

- Việc sử dụng SVG thuần tùy biến cho biểu đồ Dashboard giúp tối ưu hóa hiệu năng, giảm sự phụ thuộc vào các thư viện bên ngoài và loại bỏ các vấn đề liên quan đến việc render canvas trong môi trường kiểm thử JSDOM/Vitest.
