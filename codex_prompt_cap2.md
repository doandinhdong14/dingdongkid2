# Prompt cho Codex: Tích hợp Giao diện & Khung Học tập Cấp 2 (DingDongKids)

Hãy sao chép toàn bộ nội dung dưới đây và dán vào Codex (kèm theo file `spec.md` trong thư mục gốc dự án):

---

Hãy xây dựng hệ thống **DingDongKids** dựa trên đặc tả trong `spec.md`, trong đó **phân hệ Cấp 2 (`/cap-2`, Lớp 6–9)** phải được thiết kế **đúng chuẩn khung, bố cục, màu sắc và format giao diện** theo mô tả chi tiết bên dưới (tham chiếu cấu trúc portal học tập chuẩn Việt Nam), đồng thời kết nối đồng bộ với lõi dữ liệu chung và trang **Teacher Admin (`/admin`)**.

### 1. Bảng màu & Hệ thống Giao diện Cấp 2 (`theme-secondary`)
- **Màu chủ đạo:**
  - Xanh lá navbar & điểm nhấn chính: `#52B800` (hover `#469E00`)
  - Cam/Vàng hổ phách (Tab đang chọn, badge số bài, tiêu đề khối): `#E68A00` / `#F59E0B`
  - Xanh ngọc/Teal (nhãn Bài tập, tiêu đề trang): `#0D9488` / `#00897B`
  - Nền trang: `#F4F6F8` hoặc `#FFFFFF`, viền card mảnh `1px solid #E5E7EB`, bo góc nhẹ `4px–6px` (phong cách gọn, sắc nét, không bo tròn quá mức).
- **Font chữ:** `Inter` hoặc `Roboto` (sans-serif sạch, dễ đọc), hỗ trợ **KaTeX** cho toàn bộ công thức Toán học.

### 2. Khung Header & Thanh điều hướng dùng chung cho toàn bộ `/cap-2`
1. **Top Promo Bar (trên cùng):** Thanh mỏng nền xanh nhạt (`#E8F5E9`), căn giữa dòng chữ thông báo + link nổi bật màu cam (VD: *"Học hiệu quả cao bằng cách nâng cấp tài khoản DingDongKids"*).
2. **Brand Header:** Nền trắng, chiều cao ~`64px`:
   - Bên trái: Logo **DingDongKids** (kèm nhãn nhỏ `Cấp 2 · THCS`).
   - Bên phải: Nếu chưa đăng nhập hiện `Đăng nhập | Đăng ký`; nếu đã đăng nhập hiện Avatar tròn + Tên học sinh/Giáo viên + Dropdown menu (Hồ sơ, Lịch sử làm bài, Đổi lớp, Đăng xuất, hoặc link vào `/admin` nếu là Giáo viên).
3. **Main Navbar (Full-width nền xanh lá `#52B800`):**
   - Các mục menu viết hoa, chữ trắng đậm, căn trái:
     - Icon `Home` (Trang chủ `/cap-2`)
     - `LUYỆN BÀI TẬP` (`/cap-2/luyen-tap`)
     - `ÔN LÝ THUYẾT` (`/cap-2/ly-thuyet`)
     - `ĐỀ THI` (`/cap-2/de-thi`)
     - `THI ĐẤU ★` (`/cap-2/thi-dau` — gắn trạng thái *Sắp ra mắt* ở Phase 1)
     - `GIỚI THIỆU`
     - `HỌC PHÍ`
     - `MÃ KÍCH HOẠT`
   - **Active Tab Style (Bắt buộc):** Tab đang chọn phải có nền màu cam `#E68A00` tạo hình **hình thang cân vát hai cạnh** (trapezoid) nhô lên nhẹ trên thanh navbar xanh lá.
   - **Nút bên phải Navbar:** Nút pill màu cam `⇄ HỌC LỚP KHÁC` cho phép mở modal/dropdown chọn nhanh **Lớp 6, Lớp 7, Lớp 8, Lớp 9** (hoặc chuyển sang `/cap-1`).

### 3. Trang chủ Cấp 2 (`/cap-2`)
1. **Hero Banner (Nền trắng họa tiết lưới/gạch mờ):**
   - Chính giữa là biểu đồ tròn 3 phần tỉ lệ **30% – 30% – 40%** bao quanh bởi vòng tròn nét đứt:
     - Phần **30% Xanh lá**: Đường nối nét đứt sang trái tới khối **LÝ THUYẾT** (*Cô đọng · Dễ hiểu, dễ nhớ · Tổng hợp PP giải nhanh*).
     - Phần **40% Cam**: Đường nối nét đứt sang trái dưới tới khối **ĐÁNH GIÁ** (*Phân tích kết quả · Đề xuất giải pháp*).
     - Phần **30% Xanh ngọc**: Đường nối nét đứt sang phải tới khối **BÀI TẬP** (*Phong phú · Có lời giải chi tiết · Phương pháp giải nhanh*).
2. **Khối nội dung 2 cột bên dưới (70% Trái / 30% Phải):**
   - **Cột trái (`LUYỆN BÀI TẬP TRẮC NGHIỆM`):** Subtitle *"Lựa chọn môn và chuyên đề mà em muốn Luyện tập!"*, bên dưới là danh sách card ngang: icon minh họa bên trái, tiêu đề môn/chuyên đề màu xanh + mô tả ngắn ở giữa, nút badge màu cam bên phải hiển thị tổng số bài tập (VD: `350 BÀI TẬP`).
   - **Cột phải:** Card thông tin `VÌ SAO NÊN HỌC TRÊN DINGDONGKIDS?` liệt kê 4–5 lợi ích cốt lõi dạng checklist.

### 4. Thanh chọn Môn học (Subject Sub-Nav) — Dùng cho `/ly-thuyet`, `/luyen-tap`, `/de-thi`
- Thanh nền trắng nằm ngay dưới Main Navbar, viền dưới mảnh.
- Hiển thị hàng ngang các môn học ở giữa, mỗi môn gồm **icon nét màu riêng ở trên + chữ viết hoa ở dưới**:
  - `MÔN TOÁN` (xanh dương)
  - `MÔN NGỮ VĂN` (cam/nâu)
  - `MÔN TIẾNG ANH` (xanh dương đậm)
  - *(Thiết kế component linh hoạt để Phase 3 bật thêm Lý, Hóa, Sinh, Sử, Địa mà không vỡ layout).*
- Môn đang chọn có gạch chân/highlight rõ ràng; chuyển môn sẽ cập nhật danh sách bên dưới theo `subject` và `grade` hiện tại.

### 5. Khung Danh sách & Bộ lọc 2 Cột (Chuẩn màn hình `ĐỀ THI`, `ÔN LÝ THUYẾT`, `LUYỆN BÀI TẬP`)
Khi vào bất kỳ mục nào trong 3 mục chính (`Ôn lý thuyết`, `Luyện bài tập`, `Đề thi`), giữ nguyên bố cục chuẩn sau:
1. **Tiêu đề trang:** Chữ in hoa đậm màu xanh ngọc ở trên cùng (VD: `ĐỀ KIỂM TRA 1 TIẾT MÔN TOÁN - LỚP 6` hoặc `ÔN LÝ THUYẾT MÔN NGỮ VĂN - LỚP 7`).
2. **Bố cục 2 cột (75% Trái – 25% Phải):**
   - **Cột trái (Main List Card):**
     - Khung trắng viền mảnh `1px solid #E5E7EB`.
     - Thanh tiêu đề đầu card nền trắng, viền dưới mảnh, chữ viết hoa màu cam căn giữa (VD: `KIỂM TRA 1 TIẾT`, hoặc tên Chương khi ở mục Lý thuyết/Bài tập).
     - Danh sách các dòng mục (item rows) ngăn cách bởi đường kẻ ngang mảnh:
       - **Trái:** Icon tài liệu màu xám có dấu **tích xanh** (nếu học sinh đã hoàn thành) hoặc icon **bút chì** (nếu chưa làm).
       - **Giữa:**
         - Tiêu đề bài/đề in đậm (VD: *Đề kiểm tra 1 tiết học kì 2 - Chương 3, 4 - Đề số 1*).
         - Dòng metadata bên dưới: Icon tròn `?` + số câu (`30 câu`) | Thời gian (`45 phút`) | Phạm vi chương/chủ đề.
       - **Phải (Action Buttons):**
         - Nếu chưa làm: Nút viền xanh chữ xanh `➜ Vào thi!` (hoặc `➜ Học ngay` / `➜ Luyện tập`).
         - Nếu đã làm: Hiện 2 nút song song gồm nút viền xanh `➜ Làm đề tương tự` + nút viền xám `➜ Vào thi!` (hoặc `Xem lại`).
   - **Cột phải (Sidebar `LỰA CHỌN`):**
     - Khung trắng viền mảnh, tiêu đề `LỰA CHỌN` căn giữa.
     - Tại trang **Đề thi**: Liệt kê các bộ lọc có badge tròn viền xám bên trái + nhãn bên phải:
       - `(15P)` `Kiểm tra 15 phút`
       - `(45P)` `Kiểm tra 1 tiết`
       - `(HK)` `Kiểm tra học kì`
     - Tại trang **Ôn lý thuyết / Luyện bài tập**: Cột `LỰA CHỌN` hiển thị bộ lọc **Bộ sách (Kết nối tri thức / Chân trời sáng tạo / Cánh diều)** và **Danh sách Chương** để lọc nhanh.

### 6. Luồng Làm bài & Học chi tiết (Kế thừa `spec.md`)
- **Màn hình Ôn lý thuyết:** Hiển thị các `theory_blocks` theo đúng khuôn (`Mục tiêu`, `Kiến thức trọng tâm`, `Quy tắc/Công thức`, `Ví dụ mẫu`, `Tóm tắt`), có nút chuyển thẳng sang `Luyện bài tập của bài này`.
- **Màn hình Làm bài tập / Vào thi:**
  - Hỗ trợ 5 dạng bài trong `spec.md` (`single_choice`, `multiple_choice`, `fill_in_blank`, `matching`, `ordering`) + render KaTeX.
  - Với chế độ **Đề thi**: Có đồng hồ đếm ngược (15P / 45P / 60–90P), bảng điều hướng số câu bên phải (đã làm / chưa làm / đánh dấu), nút `Nộp bài`, sau khi nộp hiện điểm số, phân tích kết quả và lời giải chi tiết từng câu.

### 7. Mở rộng Database & Trang Admin (`/admin`)
- Bổ sung bảng `exams` (`id`, `subject_id`, `grade`, `exam_type`: `'15p' | '45p' | 'semester'`, `title`, `chapter_scope`, `duration_minutes`, `question_ids` / `exercises`, `status`) vào Prisma schema từ `spec.md`.
- Trong **Teacher Admin (`/admin`)**, ngoài 3 tab soạn **Bài học (Lý thuyết + Bài tập)**, thêm mục **Quản lý Đề thi** cho phép giáo viên:
  1. Tạo đề kiểm tra `15 phút`, `1 tiết`, `Học kì` theo Lớp (6–9) và Môn (`Toán`, `Ngữ văn`, `Tiếng Anh`).
  2. Chọn câu hỏi từ ngân hàng bài tập có sẵn hoặc thêm câu hỏi mới / import từ CSV-Excel.
  3. Gắn phạm vi chương, thời gian làm bài và bấm Xuất bản để hiển thị ngay trên giao diện `/cap-2/de-thi`.

### 8. Yêu cầu bàn giao & Dữ liệu mẫu (Seed Data)
- Cài đặt đầy đủ Next.js App Router + TypeScript + Tailwind CSS + Prisma + PostgreSQL + KaTeX.
- Tạo script `prisma/seed.ts` chứa dữ liệu mẫu hoàn chỉnh cho **Cấp 2 (Lớp 6–9)** ở cả 3 môn **Toán, Ngữ văn, Tiếng Anh**, bao gồm: ít nhất 2 chương mỗi môn, bài Lý thuyết đầy đủ các block, câu hỏi Bài tập đủ các dạng, và ít nhất 3 đề thi mẫu (`15 phút`, `1 tiết`, `Học kì`) cho mỗi môn để khi chạy `npm run dev` hiển thị ngay đầy đủ giao diện.
- Đảm bảo không lỗi TypeScript, responsive tốt trên desktop và tablet/mobile.
