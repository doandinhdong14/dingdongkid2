# Đặc tả Kỹ thuật & Sản phẩm: DingDongKids (spec.md)

**Phiên bản:** 1.0 (Phase 1 — Toán, Tiếng Việt/Ngữ văn, Tiếng Anh)  
**Hệ sinh thái:** DingDongTech (Cấp 3) · DingDongSpeak (Luyện nói Tiếng Anh) · **DingDongKids (Cấp 1 & Cấp 2)**  
**Mục tiêu:** Xây dựng nền tảng học tập trực tuyến bám sát chương trình GDPT 2018 cho học sinh Tiểu học (Lớp 1–5) và THCS (Lớp 6–9), vận hành trên **1 lõi dữ liệu & trang Admin dùng chung** và **2 giao diện (Vibe Style) tách biệt** theo lứa tuổi.

---

## 1. Tổng quan & Nguyên tắc thiết kế

DingDongKids được thiết kế xoay quanh 4 nguyên tắc cốt lõi:

1. **Học theo khuôn chuẩn (Lý thuyết → Bài tập → Trò chơi):** Mọi bài học đều đi qua 2 chặng bắt buộc ở Phase 1 (`Lý thuyết` trước, `Bài tập` sau) và mở cổng sang chặng 3 (`Trò chơi tương tác`) ở Phase 2.
2. **Dữ liệu tập trung, giáo viên tự chủ:** Giáo viên tự soạn, chỉnh sửa và xuất bản bài giảng thông qua **Teacher Admin CMS** theo các biểu mẫu (template) có sẵn, không cần can thiệp code.
3. **Dual-Vibe Architecture:** Cùng một API và cấu trúc bài học, nhưng khi học sinh chọn **Cấp 1** hoặc **Cấp 2**, toàn bộ giao diện, màu sắc, typography, kích thước chạm và nhịp độ hiển thị tự động chuyển đổi theo đúng tâm lý lứa tuổi.
4. **Sẵn sàng cho Game hóa (Game-Ready Data):** Dữ liệu bài tập được lưu dưới dạng cấu trúc (JSON schema chuẩn) thay vì văn bản tự do, giúp các mini-game ở Phase 2 đọc trực tiếp ngân hàng câu hỏi sẵn có mà giáo viên không phải nhập lại.

---

## 2. Phạm vi Phase 1 & Phân cấp Học liệu (Taxonomy)

### 2.1. Phạm vi môn học Phase 1

| Cấp học | Khối lớp | Môn học triển khai | Ghi chú đặc thù |
| :--- | :--- | :--- | :--- |
| **Cấp 1 (Tiểu học)** | Lớp 1 – Lớp 5 | Toán, Tiếng Việt, Tiếng Anh | Cần hỗ trợ audio đọc mẫu (đặc biệt Lớp 1–2), hình ảnh minh họa lớn, chia bước ngắn. |
| **Cấp 2 (THCS)** | Lớp 6 – Lớp 9 | Toán, Ngữ văn, Tiếng Anh | Cần hiển thị công thức toán học (LaTeX), trích dẫn văn bản dài, phân tầng độ khó bài tập. |

### 2.2. Cây phân cấp nội dung

Hệ thống tổ chức học liệu theo cấu trúc 6 tầng:

`Cấp học (EducationLevel)` → `Khối lớp (Grade)` → `Môn học (Subject)` → `Bộ sách (TextbookSeries)` → `Chương / Chủ đề (Chapter)` → `Bài học (Lesson)`

- **Bộ sách giáo khoa (GDPT 2018):** Hỗ trợ gắn nhãn theo 3 bộ sách phổ biến (`Kết nối tri thức với cuộc sống`, `Chân trời sáng tạo`, `Cánh diều`) và 1 nhãn `Mạch kiến thức chung` (dùng khi giáo viên muốn tạo bài ôn tập tổng hợp không phụ thuộc riêng bộ sách nào).

---

## 3. Hệ thống Dual-Vibe Style (Cấp 1 vs Cấp 2)

Hệ thống sử dụng cơ chế **Design Tokens** (`data-theme="primary"` cho Cấp 1 và `data-theme="secondary"` cho Cấp 2) để thay đổi giao diện tại runtime mà vẫn dùng chung toàn bộ component logic.

| Thuộc tính thiết kế | Vibe Cấp 1 (`theme-primary`) | Vibe Cấp 2 (`theme-secondary`) |
| :--- | :--- | :--- |
| **Cảm hứng & Tông màu** | Tươi sáng, ấm áp, thân thiện (Vàng nắng, Xanh dương trời, Xanh lá mầm trên nền kem sáng). | Hiện đại, gọn gàng, tương phản rõ (Nền trắng sạch, Xanh navy/Slate, nhấn Xanh lá chanh `#D4F638` đồng bộ DingDongTech). |
| **Typography** | Font bo tròn mềm mại (VD: Nunito / Baloo 2), cỡ chữ lớn (`18px–20px`), giãn dòng thoáng (`1.6`). | Font hình học sắc nét (VD: Inter / Plus Jakarta Sans), cỡ chữ chuẩn (`16px`), phân cấp tiêu đề rõ. |
| **Hình khối & Bo góc** | Bo góc lớn (`16px–24px`), nút bấm dạng viên thuốc (pill) có hiệu ứng nổi 3D nhẹ. | Bo góc vừa (`8px–12px`), card phẳng viền mảnh (`1px solid`), bóng đổ nhẹ. |
| **Bố cục bài học** | Chia từng thẻ (card) nhỏ, mỗi màn hình hiển thị 1 khối lý thuyết hoặc 1 câu hỏi để tránh ngợp. | Hiển thị theo danh sách có mục lục bên cạnh (sidebar), cho phép chuyển nhanh giữa các phần. |
| **Phản hồi & Động lực** | Hiệu ứng sao, huy hiệu, âm thanh chúc mừng nhẹ, nhân vật mascot dẫn dắt. | Thanh phần trăm tiến độ, chuỗi ngày học (streak), phân tích tỷ lệ đúng theo độ khó. |

---

## 4. "Khuôn sẵn" cho 1 Bài học (Lesson Template)

Mỗi bài học (`Lesson`) là một đơn vị khép kín gồm 2 phần bắt buộc: **Phần A (Lý thuyết)** và **Phần B (Bài tập)**.

### 4.1. Phần A — Khuôn Lý thuyết (Theory Blocks)

Lý thuyết được cấu thành từ danh sách các khối (`theory_blocks`) có thứ tự. Giáo viên lắp ghép bài giảng bằng 5 loại block chuẩn:

| Mã loại block | Tên hiển thị | Cấu trúc dữ liệu & Mục đích |
| :--- | :--- | :--- |
| `objective` | **Mục tiêu bài học** | Danh sách 2–4 ý ngắn gọn giúp học sinh biết mình sẽ học được gì sau bài này. |
| `concept` | **Kiến thức trọng tâm** | Nội dung văn bản Rich Text + hỗ trợ công thức Toán (KaTeX) + tùy chọn đính kèm ảnh minh họa hoặc file audio đọc mẫu. |
| `rule_callout` | **Quy tắc / Ghi nhớ** | Khung nổi bật chứa công thức, định nghĩa hoặc quy tắc ngữ pháp cốt lõi cần thuộc. |
| `worked_example` | **Ví dụ mẫu** | Gồm 3 trường tách biệt: `Đề bài ví dụ`, `Các bước giải / Phân tích`, `Kết quả`. |
| `summary` | **Tóm tắt nhanh** | 2–3 gạch đầu dòng chốt lại toàn bộ bài trước khi chuyển sang phần Bài tập. |

### 4.2. Phần B — Khuôn Bài tập (Exercise Formats)

Để đảm bảo 100% chấm điểm tự động ở Phase 1 và tương thích với trò chơi tương tác ở Phase 2, bài tập hỗ trợ 5 dạng chuẩn:

| Mã dạng bài | Tên dạng bài | Mô tả tương tác | Dữ liệu cốt lõi (`payload`) |
| :--- | :--- | :--- | :--- |
| `single_choice` | **Trắc nghiệm 1 đáp án** | Chọn 1 trong 2–4 phương án (text, công thức hoặc hình ảnh). | `options[]`, `correct_option_id` |
| `multiple_choice` | **Trắc nghiệm nhiều đáp án** | Chọn tất cả phương án đúng. | `options[]`, `correct_option_ids[]` |
| `fill_in_blank` | **Điền vào chỗ trống** | Điền số, phép tính, từ hoặc cụm từ vào ô trống trong câu/đoạn văn. | `template_text` (chứa `{{blank_1}}`), `answers[]` (hỗ trợ nhiều đáp án hợp lệ) |
| `matching` | **Ghép cặp** | Nối cột A với cột B (VD: phép tính – kết quả, từ tiếng Anh – nghĩa/ảnh). | `pairs[]` (`left_item`, `right_item`) |
| `ordering` | **Sắp xếp thứ tự** | Kéo thả sắp xếp từ thành câu, số từ bé đến lớn, hoặc các bước giải. | `items[]` (theo đúng thứ tự chuẩn, hệ thống tự xáo trộn khi hiển thị) |

**Metadata bắt buộc cho mỗi câu hỏi:**
- `difficulty`: `easy` (Nhận biết) | `medium` (Thông hiểu) | `hard` (Vận dụng).
- `hint`: Gợi ý ngắn (học sinh có thể bấm xem khi bí).
- `explanation`: Lời giải chi tiết (tự động hiện ngay sau khi học sinh trả lời sai hoặc nộp bài).
- `audio_url` / `image_url`: Media đính kèm (tùy chọn).
- `game_compatible`: `boolean` (tự động gán `true` với các câu hỏi có text ngắn, không phụ thuộc ngữ cảnh đoạn văn quá dài, sẵn sàng đưa vào mini-game).

---

## 5. Đặc tả Trang Admin cho Giáo viên (Teacher CMS)

Trang Admin (`/admin`) là trung tâm vận hành nội dung, được thiết kế tối giản để giáo viên bộ môn không rành kỹ thuật vẫn có thể tự thêm và quản lý bài học.

### 5.1. Phân quyền tài khoản (RBAC)

| Vai trò | Quyền hạn chính |
| :--- | :--- |
| **Super Admin** | Quản lý toàn bộ hệ thống; tạo/phân quyền tài khoản giáo viên; cấu hình danh mục Cấp, Lớp, Môn, Bộ sách; duyệt và gỡ xuất bản mọi bài học. |
| **Teacher (Giáo viên)** | Tạo, chỉnh sửa, xem trước bài học trong phạm vi Môn/Lớp được phân công; gửi bài chờ duyệt (`In Review`) hoặc xuất bản trực tiếp (tùy cấu hình quyền). |

### 5.2. Các màn hình chức năng chính trong Admin

1. **Dashboard tổng quan:** Thống kê số bài học theo trạng thái (`Nháp`, `Chờ duyệt`, `Đã xuất bản`), số lượng câu hỏi theo từng môn/lớp, danh sách bài mới cập nhật.
2. **Quản lý Cây chương trình (Curriculum Manager):** Tạo/sắp xếp `Chương` và `Bài học` theo từng Lớp – Môn – Bộ sách bằng thao tác kéo thả thứ tự.
3. **Trình soạn thảo Bài học theo khuôn (Guided Lesson Builder):** Giao diện chia 3 tab rõ ràng theo đúng luồng chuẩn:
   - **Tab 1 — Thông tin chung:** Chọn Cấp, Lớp, Môn, Bộ sách, Chương, Tên bài học, Mô tả ngắn, Trạng thái xuất bản.
   - **Tab 2 — Soạn Lý thuyết (Block Editor):**
     - Nút `+ Thêm Block` cho phép chọn nhanh 1 trong 5 loại block (`Mục tiêu`, `Kiến thức trọng tâm`, `Quy tắc`, `Ví dụ mẫu`, `Tóm tắt`).
     - Hỗ trợ thanh công cụ soạn thảo: In đậm/nghiêng, danh sách, chèn công thức Toán (trình gõ LaTeX trực quan có xem trước), chèn bảng, upload ảnh và upload/ghi âm audio.
     - Kéo thả để đảo thứ tự các block.
   - **Tab 3 — Soạn Bài tập (Exercise Builder):**
     - Nút `+ Thêm câu hỏi` với bộ chọn 5 dạng bài chuẩn; giao diện nhập liệu tự đổi theo đúng dạng bài đã chọn.
     - **Import hàng loạt:** Nút tải file mẫu Excel/CSV để giáo viên soạn sẵn hàng chục câu hỏi trắc nghiệm/điền khuyết bên ngoài rồi nạp một lần vào bài học.
     - Nút **Nhân bản câu hỏi** để tạo nhanh các câu tương tự khác số liệu.
4. **Chế độ Xem trước 2 giao diện (Dual-Vibe Live Preview):**
   - Nút `Xem trước` ngay trên thanh công cụ trình soạn thảo, cho phép giáo viên bật/tắt nhanh giữa **Giao diện Cấp 1** và **Giao diện Cấp 2** để kiểm tra lỗi hiển thị chữ, công thức Toán hoặc hình ảnh trước khi bấm Xuất bản.
5. **Thư viện Media (Media Library):** Kho lưu trữ tập trung hình ảnh minh họa và file âm thanh (đọc mẫu Tiếng Việt, phát âm Tiếng Anh) để giáo viên tìm kiếm và tái sử dụng giữa các bài.

### 5.3. Quy trình xuất bản nội dung (Workflow)

`Draft (Bản nháp)` → `In Review (Chờ duyệt)` → `Published (Đã xuất bản)` → `Archived (Lưu trữ)`

- Giáo viên có thể lưu nháp bất kỳ lúc nào; bài ở trạng thái `Draft` hoặc `In Review` chưa hiển thị ra phía học sinh.
- Khi bài đã `Published`, nếu giáo viên sửa nội dung, hệ thống hỗ trợ lưu bản nháp chỉnh sửa hoặc cập nhật trực tiếp có ghi log lịch sử chỉnh sửa (`updated_by`, `updated_at`).

---

## 6. Luồng trải nghiệm Học sinh (Student Flow)

1. **Cổng chọn Cấp học (Landing / Mode Switcher):**
   - Học sinh chọn **Cấp 1 (Lớp 1–5)** hoặc **Cấp 2 (Lớp 6–9)**. Hệ thống áp dụng ngay Vibe Style tương ứng.
2. **Chọn Lớp, Môn & Bộ sách:**
   - Chọn khối lớp → Chọn 1 trong 3 môn (`Toán`, `Tiếng Việt / Ngữ văn`, `Tiếng Anh`) → Chọn bộ sách đang học.
3. **Bản đồ Chương & Bài học:**
   - Hiển thị danh sách các chương và bài học theo thứ tự, kèm trạng thái từng bài (`Chưa học`, `Đang học lý thuyết`, `Đang làm bài tập`, `Hoàn thành` + điểm số cao nhất).
4. **Màn hình Học bài (2 bước bắt buộc):**
   - **Bước 1 — Học Lý thuyết:** Học sinh đọc lần lượt các block lý thuyết. Với Cấp 1, hiển thị từng block dạng thẻ lớn kèm nút `Tiếp theo`; với Cấp 2, hiển thị mạch lạc có thanh tiến độ đọc. Khi xem xong block cuối, nút `Bắt đầu làm bài tập` được mở khóa.
   - **Bước 2 — Làm Bài tập:** Học sinh làm lần lượt các câu hỏi. Hệ thống hỗ trợ:
     - Cấp 1: Chấm và hiện phản hồi ngay sau từng câu (kèm lời giải dễ hiểu).
     - Cấp 2: Cho phép làm hết bộ bài tập rồi bấm `Nộp bài` (hoặc chọn chế độ luyện tập kiểm tra từng câu), sau đó hiển thị bảng tổng kết điểm, thời gian làm và lời giải chi tiết cho từng câu sai.
   - **Bước 3 — Trò chơi tương tác (Phase 2 Placeholder):** Sau khi hoàn thành bài tập, hiển thị khu vực `Thử thách trò chơi` (ở Phase 1 có thể gắn trạng thái `Sắp ra mắt` hoặc ẩn gọn theo cấu hình).

---

## 7. Kiến trúc mở rộng cho Trò chơi tương tác (Phase 2 Hook)

Để Phase 2 triển khai trò chơi mượt mà mà không phải đập đi xây lại database:

- Mỗi `Lesson` có thêm cấu hình tùy chọn `game_settings` (JSON): cho phép bật/tắt trò chơi và chọn mẫu game phù hợp (VD: *Lật thẻ ghép đôi* dùng dữ liệu `matching`, *Vượt chướng ngại vật* dùng `single_choice`, *Xếp toa tàu* dùng `ordering`).
- Khi học sinh mở game của một bài học, Game Engine chỉ cần gọi API lấy danh sách `exercises` của bài đó có cờ `game_compatible = true`, xáo trộn ngẫu nhiên và đổ vào giao diện game.

---

## 8. Mô hình Dữ liệu Cốt lõi (Database Schema)

Đề xuất sử dụng cơ sở dữ liệu quan hệ (**PostgreSQL** kết hợp trường `JSONB` cho các block linh hoạt):

| Bảng (Table) | Các trường chính | Vai trò |
| :--- | :--- | :--- |
| `users` | `id`, `email`, `password_hash`, `full_name`, `role` (`student` \| `teacher` \| `super_admin`), `grade_id`, `avatar_url` | Lưu tài khoản học sinh, giáo viên và quản trị viên. |
| `subjects` | `id`, `code` (`math` \| `vietnamese` \| `english`), `name`, `education_level` (`primary` \| `secondary`), `icon` | Danh mục môn học theo cấp. |
| `textbook_series` | `id`, `code`, `name` | Danh mục bộ sách (Kết nối tri thức, Chân trời sáng tạo, Cánh diều, Chung). |
| `chapters` | `id`, `subject_id`, `grade`, `textbook_series_id`, `title`, `order_index` | Phân chương/chủ đề theo lớp, môn và bộ sách. |
| `lessons` | `id`, `chapter_id`, `title`, `slug`, `summary`, `order_index`, `status`, `game_config` (JSONB), `created_by`, `updated_at` | Lưu thông tin bài học và trạng thái xuất bản. |
| `theory_blocks` | `id`, `lesson_id`, `block_type`, `title`, `content` (JSONB), `order_index` | Lưu từng khối lý thuyết theo thứ tự trong bài học. |
| `exercises` | `id`, `lesson_id`, `question_type`, `difficulty`, `prompt` (JSONB), `payload` (JSONB), `hint`, `explanation`, `game_compatible`, `order_index` | Lưu ngân hàng câu hỏi bài tập gắn với bài học. |
| `media_assets` | `id`, `file_url`, `file_type` (`image` \| `audio`), `file_name`, `uploaded_by`, `created_at` | Quản lý ảnh và audio giáo viên tải lên. |
| `student_progress` | `id`, `user_id`, `lesson_id`, `theory_completed`, `best_score`, `status`, `last_accessed_at` | Theo dõi tiến độ học lý thuyết & bài tập của học sinh. |
| `exercise_attempts` | `id`, `user_id`, `lesson_id`, `score`, `total_questions`, `answers_detail` (JSONB), `completed_at` | Lưu lịch sử các lần làm bài để thống kê. |

---

## 9. API Endpoints Cốt lõi

### 9.1. Nhóm API cho Học sinh (Public / Student)
- `GET /api/curriculum?level={primary|secondary}&grade={1..9}&subject={code}&book={code}` — Lấy cây chương trình (chỉ trả về bài `published`).
- `GET /api/lessons/{lessonId}` — Lấy chi tiết bài học gồm `theory_blocks` và danh sách `exercises` (đã ẩn đáp án đúng trước khi nộp, trừ chế độ luyện tập từng câu).
- `POST /api/lessons/{lessonId}/theory-complete` — Đánh dấu học sinh đã hoàn thành phần Lý thuyết.
- `POST /api/lessons/{lessonId}/submit` — Nộp bài tập, server chấm điểm, lưu `exercise_attempts`, cập nhật `student_progress` và trả về kết quả + lời giải chi tiết.

### 9.2. Nhóm API cho Trang Admin Giáo viên (Protected: Teacher / Super Admin)
- `GET /api/admin/lessons` — Danh sách bài học có bộ lọc (Cấp, Lớp, Môn, Trạng thái).
- `POST /api/admin/lessons` — Tạo bài học mới.
- `PUT /api/admin/lessons/{lessonId}` — Cập nhật thông tin bài học & trạng thái (`Draft` / `In Review` / `Published`).
- `PUT /api/admin/lessons/{lessonId}/theory` — Lưu toàn bộ danh sách và thứ tự `theory_blocks`.
- `POST /api/admin/lessons/{lessonId}/exercises` — Thêm câu hỏi mới hoặc import hàng loạt từ CSV/Excel.
- `PUT /api/admin/exercises/{exerciseId}` & `DELETE /api/admin/exercises/{exerciseId}` — Sửa/xóa câu hỏi.
- `POST /api/admin/media/upload` — Tải ảnh hoặc file audio lên Object Storage.

---

## 10. Đề xuất Tech Stack & Lộ trình Triển khai

### 10.1. Tech Stack đề xuất
- **Frontend & Backend:** **Next.js (App Router) + TypeScript** — Tối ưu SEO cho trang giới thiệu, chia route rõ ràng giữa `(student)` và `(admin)`, triển khai nhanh bằng một codebase duy nhất.
- **Styling & Dual-Theme:** **Tailwind CSS** kết hợp CSS Variables cho 2 theme `primary` (Cấp 1) và `secondary` (Cấp 2).
- **Rich Text & Toán học:** **Tiptap** (trình soạn thảo block cho Admin) + **KaTeX** (hiển thị công thức Toán nhanh, nhẹ).
- **Database & ORM:** **PostgreSQL + Prisma ORM** (dễ quản lý schema quan hệ + JSONB, tương thích tốt với các công cụ AI coding như Codex).
- **Lưu trữ Media:** Cloudflare R2 hoặc AWS S3 (lưu ảnh minh họa và audio phát âm).

### 10.2. Lộ trình triển khai

| Giai đoạn | Mục tiêu trọng tâm | Sản phẩm bàn giao |
| :--- | :--- | :--- |
| **Phase 1A — Nền tảng & Admin** | Dựng Database, hệ thống phân quyền, Dual-Theme Engine và **Trang Admin cho giáo viên**. | Giáo viên đăng nhập, tạo bài học theo khuôn Lý thuyết + 5 dạng Bài tập, xem trước 2 vibe và xuất bản được. |
| **Phase 1B — Học sinh & Học liệu đầu tiên** | Hoàn thiện luồng học sinh (Lý thuyết → Bài tập → Chấm điểm), nạp dữ liệu mẫu cho **Toán, Tiếng Việt/Ngữ văn, Tiếng Anh**. | Hệ thống chạy hoàn chỉnh cho học sinh Cấp 1 và Cấp 2 trải nghiệm song song. |
| **Phase 2 — Trò chơi & Trợ lý AI** | Bổ sung các template Mini-game đọc từ ngân hàng câu hỏi sẵn có; thêm tính năng AI tách đề từ file Word/PDF trong Admin. | Tăng tương tác cho học sinh và giảm 70% thời gian nhập liệu cho giáo viên. |
| **Phase 3 — Mở rộng toàn bộ môn** | Nhân bản khuôn sang Khoa học, Lịch sử & Địa lý, Vật lý, Hóa học, Sinh học, Tin học. | Phủ đầy đủ các môn Cấp 1 và Cấp 2 trên DingDongKids. |
