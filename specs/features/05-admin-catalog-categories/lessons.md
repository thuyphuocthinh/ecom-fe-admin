# Lessons: 05-admin-catalog-categories

> Lessons learned from earlier work on this feature, added by `speckit-ai done`. Read them before changing the feature.

## 2026-10-16 · 05-admin-catalog-categories

- Việc truyền danh sách danh mục trực tiếp vào hàm `getDescendantIds(id, categories)` giúp các component như `MoveCategoryDialog` có thể tính toán chính xác tập danh mục loại trừ mà không phụ thuộc vào trạng thái global tĩnh của service.
