# DingDongKids (Phase 1 — GDPT 2018)

Nền tảng học tập trực tuyến cho học sinh Tiểu học (Lớp 1–5) và THCS (Lớp 6–9) với **1 lõi dữ liệu & Teacher Admin CMS dùng chung** và **2 giao diện (Dual-Vibe Architecture)** tự động thích ứng theo lứa tuổi.

## Kiến trúc & Tính năng đã triển khai

1. **Dual-Vibe Style Engine (`data-theme="primary"` vs `data-theme="secondary"`):**
   - **Cấp 1 (Tiểu học):** Tông màu ấm áp, font bo tròn (`Nunito` / `Baloo 2`), nút viên thuốc 3D, hiển thị từng thẻ bài + Mascot đồng hành, hiệu ứng sao thưởng & âm thanh chúc mừng, chấm phản hồi ngay từng câu.
   - **Cấp 2 (THCS):** Tông màu hiện đại tương phản cao (`#0F172A` + điểm nhấn `#D4F638`), font sắc nét (`Inter` / `Plus Jakarta Sans`), công thức Toán KaTeX, mục lục chuyển nhanh, chế độ Kiểm tra (nộp cả bài + phân tích độ khó) và Luyện tập từng câu.
2. **Khuôn chuẩn 1 Bài học (`Lesson Template`):**
   - **Phần A — Lý thuyết:** 5 loại block (`objective`, `concept`, `rule_callout`, `worked_example`, `summary`).
   - **Phần B — Bài tập:** 5 dạng bài tự động chấm điểm (`single_choice`, `multiple_choice`, `fill_in_blank`, `matching`, `ordering`), kèm metadata `difficulty`, `hint`, `explanation`, `game_compatible`.
   - **Phần C — Phase 2 Game Hook:** Cấu hình `game_config` JSON & đếm câu hỏi `game_compatible = true`.
3. **Teacher Admin CMS (`/admin`):**
   - Dashboard thống kê theo trạng thái & môn học.
   - Curriculum Manager quản lý & sắp xếp thứ tự Chương / Bài học.
   - Guided Lesson Builder 3 tab: Thông tin chung (kèm Workflow xuất bản & Lịch sử chỉnh sửa) + Soạn Lý thuyết (Tiptap + trình gõ LaTeX KaTeX trực quan + Media Picker) + Soạn Bài tập (5 dạng bài, Nhân bản câu hỏi, Tải file mẫu & Import hàng loạt Excel/CSV).
   - Dual-Vibe Live Preview ngay trong trình soạn thảo.
   - Thư viện Media (upload ảnh/audio + ghi âm trực tiếp trên trình duyệt).
   - Phân quyền RBAC (`super_admin` vs `teacher`).

## Hướng dẫn chạy local

```bash
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

Mở trình duyệt tại `http://localhost:3000`.

### Tài khoản Demo có sẵn

| Vai trò | Email | Mật khẩu |
| :--- | :--- | :--- |
| **Super Admin** | `admin@dingdongkids.vn` | `Admin@123` |
| **Giáo viên CMS** | `teacher@dingdongkids.vn` | `Teacher@123` |
| **Học sinh Cấp 1 (Lớp 3)** | `hocsinh1@dingdongkids.vn` | `Student@123` |
| **Học sinh Cấp 2 (Lớp 7)** | `hocsinh2@dingdongkids.vn` | `Student@123` |

## Chuyển sang PostgreSQL (Production)

Dự án đi kèm `prisma/schema.postgres.prisma` (sử dụng kiểu `JSONB` gốc theo Section 8 & 10) và `docker-compose.yml`:

```bash
docker compose up -d
# Cập nhật DATABASE_URL="postgresql://dingdong:dingdong@localhost:5432/dingdongkids" trong .env
npx prisma db push --schema=prisma/schema.postgres.prisma
```
