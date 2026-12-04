import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { TEXTBOOK_SERIES_LIST } from "../src/types/curriculum";
import { seedCap1ExtraData } from "./seedCap1";
import { seedCap2FullData } from "./seedCap2";

const prisma = new PrismaClient();

function createSampleWavFile(filePath: string) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const sampleRate = 8000;
  const durationSec = 0.6;
  const numSamples = Math.floor(sampleRate * durationSec);
  const buffer = Buffer.alloc(44 + numSamples * 2);

  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(numSamples * 2, 40);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const freq = t < 0.3 ? 523.25 : 659.25; // C5 -> E5 cheerful chime
    const env = Math.sin((Math.PI * i) / numSamples);
    const sample = Math.round(Math.sin(2 * Math.PI * freq * t) * 12000 * env);
    buffer.writeInt16LE(sample, 44 + i * 2);
  }
  fs.writeFileSync(filePath, buffer);
}

async function main() {
  console.log("Seeding DingDongKids database...");

  // Clear existing data cleanly in dependency order
  await prisma.examAttempt.deleteMany();
  await prisma.exam.deleteMany();
  await prisma.lessonRevision.deleteMany();
  await prisma.exerciseAttempt.deleteMany();
  await prisma.studentProgress.deleteMany();
  await prisma.exercise.deleteMany();
  await prisma.theoryBlock.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.chapter.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.textbookSeries.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.user.deleteMany();

  // 1. Create Demo Users
  const adminHash = await bcrypt.hash("Admin@123", 10);
  const teacherHash = await bcrypt.hash("Teacher@123", 10);
  const studentHash = await bcrypt.hash("Student@123", 10);

  const superAdmin = await prisma.user.create({
    data: {
      email: "admin@dingdongkids.vn",
      passwordHash: adminHash,
      fullName: "Quản trị viên Hệ thống",
      role: "super_admin",
      canPublishDirectly: true,
      allowedSubjects: JSON.stringify(["math", "vietnamese", "english"]),
      allowedGrades: JSON.stringify([1, 2, 3, 4, 5, 6, 7, 8, 9]),
    },
  });

  const teacher = await prisma.user.create({
    data: {
      email: "teacher@dingdongkids.vn",
      passwordHash: teacherHash,
      fullName: "Cô Minh Anh (Giáo viên)",
      role: "teacher",
      canPublishDirectly: true,
      allowedSubjects: JSON.stringify(["math", "vietnamese", "english"]),
      allowedGrades: JSON.stringify([1, 2, 3, 4, 5, 6, 7, 8, 9]),
    },
  });

  await prisma.user.create({
    data: {
      email: "giaovien.toan@dingdongkids.vn",
      passwordHash: teacherHash,
      fullName: "Thầy Hoàng Nam (Toán Tiểu học)",
      role: "teacher",
      canPublishDirectly: false,
      allowedSubjects: JSON.stringify(["math"]),
      allowedGrades: JSON.stringify([1, 2, 3, 4, 5]),
    },
  });

  const student1 = await prisma.user.create({
    data: {
      email: "hocsinh1@dingdongkids.vn",
      passwordHash: studentHash,
      fullName: "Bé Gia Hân (Lớp 3)",
      role: "student",
      gradeId: 3,
      stars: 45,
      streakDays: 4,
    },
  });

  const student2 = await prisma.user.create({
    data: {
      email: "hocsinh2@dingdongkids.vn",
      passwordHash: studentHash,
      fullName: "Minh Khôi (Lớp 7)",
      role: "student",
      gradeId: 7,
      stars: 120,
      streakDays: 7,
    },
  });

  // 2. Create Media Assets
  const wavPath = path.join(process.cwd(), "public", "uploads", "sample-chime.wav");
  createSampleWavFile(wavPath);

  await prisma.mediaAsset.createMany({
    data: [
      {
        fileUrl: "/media/math-multiply-3.svg",
        fileType: "image",
        fileName: "Minh họa bảng nhân 3.svg",
        mimeType: "image/svg+xml",
        fileSize: 1850,
        uploadedById: teacher.id,
      },
      {
        fileUrl: "/media/geometry-opposite-angles.svg",
        fileType: "image",
        fileName: "Hai góc đối đỉnh.svg",
        mimeType: "image/svg+xml",
        fileSize: 1620,
        uploadedById: teacher.id,
      },
      {
        fileUrl: "/media/english-family.svg",
        fileType: "image",
        fileName: "Từ vựng gia đình Tiếng Anh.svg",
        mimeType: "image/svg+xml",
        fileSize: 2100,
        uploadedById: teacher.id,
      },
      {
        fileUrl: "/uploads/sample-chime.wav",
        fileType: "audio",
        fileName: "Âm thanh đọc mẫu / hiệu ứng.wav",
        mimeType: "audio/wav",
        fileSize: 9644,
        uploadedById: teacher.id,
      },
    ],
  });

  // 3. Create Subjects (Primary & Secondary)
  const pMath = await prisma.subject.create({
    data: {
      code: "math",
      name: "Toán",
      educationLevel: "primary",
      icon: "Calculator",
      description: "Số học, phép tính, hình học trực quan và giải toán có lời văn.",
      orderIndex: 1,
    },
  });
  const pViet = await prisma.subject.create({
    data: {
      code: "vietnamese",
      name: "Tiếng Việt",
      educationLevel: "primary",
      icon: "BookOpen",
      description: "Đọc hiểu, từ vựng, câu văn và luyện viết sáng tạo.",
      orderIndex: 2,
    },
  });
  const pEng = await prisma.subject.create({
    data: {
      code: "english",
      name: "Tiếng Anh",
      educationLevel: "primary",
      icon: "Languages",
      description: "Từ vựng quen thuộc, mẫu câu giao tiếp và nghe phát âm chuẩn.",
      orderIndex: 3,
    },
  });

  const sMath = await prisma.subject.create({
    data: {
      code: "math",
      name: "Toán",
      educationLevel: "secondary",
      icon: "Sigma",
      description: "Số hữu tỉ, đại số, hàm số và hình học phẳng theo chuẩn GDPT 2018.",
      orderIndex: 1,
    },
  });
  const sLit = await prisma.subject.create({
    data: {
      code: "vietnamese",
      name: "Ngữ văn",
      educationLevel: "secondary",
      icon: "Feather",
      description: "Đọc hiểu văn bản, thực hành tiếng Việt và kỹ năng nghị luận.",
      orderIndex: 2,
    },
  });
  const sEng = await prisma.subject.create({
    data: {
      code: "english",
      name: "Tiếng Anh",
      educationLevel: "secondary",
      icon: "Globe",
      description: "Ngữ pháp trọng tâm, từ vựng học thuật và đọc hiểu theo chủ điểm.",
      orderIndex: 3,
    },
  });

  // 4. Create Textbook Series
  const books: Record<string, string> = {};
  for (let i = 0; i < TEXTBOOK_SERIES_LIST.length; i++) {
    const item = TEXTBOOK_SERIES_LIST[i];
    const created = await prisma.textbookSeries.create({
      data: {
        code: item.code,
        name: item.name,
        shortName: item.shortName,
        orderIndex: i + 1,
      },
    });
    books[item.code] = created.id;
  }

  // =========================================================================
  // CẤP 1 — LỚP 3 — TOÁN (Kết nối tri thức + Mạch kiến thức chung)
  // =========================================================================
  const chP3Math1 = await prisma.chapter.create({
    data: {
      subjectId: pMath.id,
      grade: 3,
      textbookSeriesId: books.gdpt2018,
      title: "Chương 1: Bảng nhân, bảng chia",
      description: "Làm quen với phép nhân, phép chia trong phạm vi 100.",
      orderIndex: 1,
    },
  });

  const chP3MathCommon = await prisma.chapter.create({
    data: {
      subjectId: pMath.id,
      grade: 3,
      textbookSeriesId: books.gdpt2018,
      title: "Chuyên đề ôn tập: Tìm thành phần chưa biết",
      description: "Bài tập tổng hợp theo chuẩn GDPT 2018.",
      orderIndex: 1,
    },
  });

  const lessonP3Math1 = await prisma.lesson.create({
    data: {
      chapterId: chP3Math1.id,
      title: "Bài 1: Bảng nhân 3",
      slug: "lop-3-toan-bang-nhan-3",
      summary: "Hình thành bảng nhân 3 từ phép cộng các số hạng bằng nhau và vận dụng giải toán.",
      orderIndex: 1,
      status: "published",
      publishedAt: new Date(),
      createdById: teacher.id,
      updatedById: teacher.id,
      gameConfig: JSON.stringify({
        enabled: true,
        template: "obstacle_run",
        title: "Chú ếch vượt suối — Bảng nhân 3",
      }),
      theoryBlocks: {
        create: [
          {
            blockType: "objective",
            title: "Mục tiêu bài học",
            orderIndex: 1,
            content: JSON.stringify({
              items: [
                "Hiểu được ý nghĩa phép nhân 3 × n là lấy 3 lặp lại n lần.",
                "Thuộc lòng bảng nhân 3 từ 3 × 1 đến 3 × 10.",
                "Vận dụng tính nhẩm nhanh và giải các bài toán thực tế.",
              ],
            }),
          },
          {
            blockType: "concept",
            title: "Khám phá: 3 được lấy mấy lần?",
            orderIndex: 2,
            content: JSON.stringify({
              html: "<p>Mỗi đĩa có <strong>3 quả táo</strong>. Nếu có <strong>2 đĩa</strong>, ta có tất cả bao nhiêu quả táo?</p><p>Phép cộng: <strong>3 + 3 = 6</strong>. Vì số 3 được lấy 2 lần nên ta viết thành phép nhân: <strong>$3 \\times 2 = 6$</strong>.</p>",
              image_url: "/media/math-multiply-3.svg",
              audio_url: "/uploads/sample-chime.wav",
              caption: "3 được lấy 2 lần viết thành 3 × 2 = 6",
            }),
          },
          {
            blockType: "rule_callout",
            title: "Ghi nhớ Bảng nhân 3",
            orderIndex: 3,
            content: JSON.stringify({
              label: "Bảng nhân cần thuộc",
              formula: "3 \\times 1 = 3 \\quad|\\quad 3 \\times 2 = 6 \\quad|\\quad 3 \\times 3 = 9 \\quad|\\quad 3 \\times 4 = 12 \\quad|\\quad 3 \\times 5 = 15",
              html: "<p>Các tích liên tiếp trong bảng nhân 3 <strong>hơn kém nhau 3 đơn vị</strong>: 3, 6, 9, 12, 15, 18, 21, 24, 27, 30.</p>",
            }),
          },
          {
            blockType: "worked_example",
            title: "Ví dụ mẫu: Đếm chân bàn học",
            orderIndex: 4,
            content: JSON.stringify({
              problem: "Mỗi bông hoa có 3 cánh hoa. Hỏi 7 bông hoa như thế có tất cả bao nhiêu cánh hoa?",
              steps: "Bước 1: Xác định 1 bông hoa có 3 cánh.\nBước 2: Có 7 bông hoa, tức là 3 cánh hoa được lấy 7 lần.\nBước 3: Thực hiện phép nhân: 3 × 7 = 21 (cánh hoa).",
              result: "Đáp số: 21 cánh hoa.",
            }),
          },
          {
            blockType: "summary",
            title: "Tóm tắt nhanh",
            orderIndex: 5,
            content: JSON.stringify({
              items: [
                "Muốn tìm kết quả phép nhân 3 × n, ta cộng thêm 3 vào kết quả của 3 × (n - 1).",
                "Hãy đọc nhẩm xuôi và ngược bảng nhân 3 để sang phần bài tập nhé!",
              ],
            }),
          },
        ],
      },
      exercises: {
        create: [
          {
            questionType: "single_choice",
            difficulty: "easy",
            orderIndex: 1,
            prompt: JSON.stringify({ text: "Kết quả của phép tính $3 \\times 4$ là bao nhiêu?" }),
            payload: JSON.stringify({
              options: [
                { id: "a", text: "9" },
                { id: "b", text: "12" },
                { id: "c", text: "15" },
                { id: "d", text: "7" },
              ],
              correct_option_id: "b",
            }),
            hint: "Em lấy 3 + 3 + 3 + 3 nhé!",
            explanation: "3 được lấy 4 lần: $3 \\times 4 = 3 + 3 + 3 + 3 = 12$.",
            gameCompatible: true,
          },
          {
            questionType: "multiple_choice",
            difficulty: "medium",
            orderIndex: 2,
            prompt: JSON.stringify({ text: "Chọn TẤT CẢ các phép tính có kết quả bằng 18:" }),
            payload: JSON.stringify({
              options: [
                { id: "a", text: "$3 \\times 6$" },
                { id: "b", text: "$3 \\times 5$" },
                { id: "c", text: "$6 \\times 3$" },
                { id: "d", text: "$3 \\times 7$" },
              ],
              correct_option_ids: ["a", "c"],
            }),
            hint: "Nhớ lại tích nào trong bảng nhân 3 bằng 18, và tính chất giao hoán của phép nhân.",
            explanation: "$3 \\times 6 = 18$ và $6 \\times 3 = 18$. Còn $3 \\times 5 = 15$, $3 \\times 7 = 21$.",
            gameCompatible: false,
          },
          {
            questionType: "fill_in_blank",
            difficulty: "easy",
            orderIndex: 3,
            prompt: JSON.stringify({ text: "Điền số thích hợp vào chỗ trống:" }),
            payload: JSON.stringify({
              template_text: "3 × 8 = {{blank_1}} và 3 × 9 = {{blank_2}}",
              answers: [
                { blank_id: "blank_1", accepted_values: ["24"] },
                { blank_id: "blank_2", accepted_values: ["27"] },
              ],
            }),
            hint: "3 × 7 = 21, cộng thêm 3 sẽ ra 3 × 8.",
            explanation: "Ta có $3 \\times 8 = 24$ và $3 \\times 9 = 27$.",
            gameCompatible: true,
          },
          {
            questionType: "matching",
            difficulty: "medium",
            orderIndex: 4,
            prompt: JSON.stringify({ text: "Ghép mỗi phép nhân ở cột trái với kết quả đúng ở cột phải:" }),
            payload: JSON.stringify({
              pairs: [
                { id: "p1", left_item: "3 × 3", right_item: "9" },
                { id: "p2", left_item: "3 × 5", right_item: "15" },
                { id: "p3", left_item: "3 × 7", right_item: "21" },
                { id: "p4", left_item: "3 × 10", right_item: "30" },
              ],
            }),
            hint: "Đếm cách 3: 3, 6, 9, 12, 15, 18, 21...",
            explanation: "3×3=9; 3×5=15; 3×7=21; 3×10=30.",
            gameCompatible: true,
          },
          {
            questionType: "ordering",
            difficulty: "hard",
            orderIndex: 5,
            prompt: JSON.stringify({ text: "Sắp xếp các phép tính sau theo thứ tự kết quả TỪ BÉ ĐẾN LỚN:" }),
            payload: JSON.stringify({
              items: [
                { id: "o1", text: "3 × 2" },
                { id: "o2", text: "3 × 4" },
                { id: "o3", text: "3 × 6" },
                { id: "o4", text: "3 × 9" },
              ],
            }),
            hint: "Tính kết quả từng phép tính trước rồi xếp từ nhỏ đến lớn.",
            explanation: "Vì $3 \\times 2 = 6 < 3 \\times 4 = 12 < 3 \\times 6 = 18 < 3 \\times 9 = 27$.",
            gameCompatible: true,
          },
        ],
      },
    },
    include: { exercises: true },
  });

  await prisma.lesson.create({
    data: {
      chapterId: chP3Math1.id,
      title: "Bài 2: Bảng chia 3",
      slug: "lop-3-toan-bang-chia-3",
      summary: "Hình thành bảng chia 3 từ bảng nhân 3 và giải toán chia đều thành 3 phần.",
      orderIndex: 2,
      status: "published",
      publishedAt: new Date(),
      createdById: teacher.id,
      updatedById: teacher.id,
      gameConfig: JSON.stringify({
        enabled: true,
        template: "flip_match",
        title: "Lật thẻ Bảng chia 3",
      }),
      theoryBlocks: {
        create: [
          {
            blockType: "objective",
            title: "Mục tiêu bài học",
            orderIndex: 1,
            content: JSON.stringify({
              items: [
                "Biết mối quan hệ giữa phép nhân 3 và phép chia cho 3.",
                "Thuộc bảng chia 3 từ 3 : 3 đến 30 : 3.",
              ],
            }),
          },
          {
            blockType: "rule_callout",
            title: "Quy tắc vàng",
            orderIndex: 2,
            content: JSON.stringify({
              label: "Từ phép nhân suy ra phép chia",
              formula: "3 \\times 4 = 12 \\implies 12 : 3 = 4",
              html: "<p>Muốn tính <strong>12 : 3</strong>, em nhẩm <em>3 nhân mấy bằng 12?</em> Vì 3 × 4 = 12 nên 12 : 3 = 4.</p>",
            }),
          },
          {
            blockType: "summary",
            title: "Ghi nhớ nhanh",
            orderIndex: 3,
            content: JSON.stringify({
              items: ["Thuộc bảng nhân 3 thì em sẽ làm bảng chia 3 cực nhanh!"],
            }),
          },
        ],
      },
      exercises: {
        create: [
          {
            questionType: "single_choice",
            difficulty: "easy",
            orderIndex: 1,
            prompt: JSON.stringify({ text: "Tính: $21 : 3 = ?$" }),
            payload: JSON.stringify({
              options: [
                { id: "a", text: "6" },
                { id: "b", text: "7" },
                { id: "c", text: "8" },
                { id: "d", text: "9" },
              ],
              correct_option_id: "b",
            }),
            hint: "3 nhân mấy bằng 21?",
            explanation: "Vì $3 \\times 7 = 21$ nên $21 : 3 = 7$.",
            gameCompatible: true,
          },
          {
            questionType: "fill_in_blank",
            difficulty: "medium",
            orderIndex: 2,
            prompt: JSON.stringify({ text: "Có 27 chiếc bánh chia đều vào 3 hộp. Hỏi mỗi hộp có mấy chiếc bánh?" }),
            payload: JSON.stringify({
              template_text: "Mỗi hộp có {{blank_1}} chiếc bánh.",
              answers: [{ blank_id: "blank_1", accepted_values: ["9"] }],
            }),
            hint: "Thực hiện phép chia 27 : 3.",
            explanation: "Số bánh mỗi hộp là: $27 : 3 = 9$ (chiếc bánh).",
            gameCompatible: true,
          },
        ],
      },
    },
    include: { exercises: true },
  });

  await prisma.lesson.create({
    data: {
      chapterId: chP3MathCommon.id,
      title: "Tìm số bị chia và thừa số chưa biết",
      slug: "lop-3-toan-tim-thanh-phan-chua-biet",
      summary: "Ôn tập dạng toán tìm x cơ bản theo chuẩn Bộ GD&ĐT.",
      orderIndex: 1,
      status: "published",
      publishedAt: new Date(),
      createdById: superAdmin.id,
      updatedById: superAdmin.id,
      theoryBlocks: {
        create: [
          {
            blockType: "rule_callout",
            title: "Quy tắc tìm thừa số",
            orderIndex: 1,
            content: JSON.stringify({
              label: "Ghi nhớ",
              formula: "\\text{Thừa số} = \\text{Tích} : \\text{Thừa số kia}",
              html: "<p>Muốn tìm một thừa số, ta lấy tích chia cho thừa số kia.</p>",
            }),
          },
        ],
      },
      exercises: {
        create: [
          {
            questionType: "fill_in_blank",
            difficulty: "medium",
            orderIndex: 1,
            prompt: JSON.stringify({ text: "Tìm số thích hợp: $? \\times 3 = 24$" }),
            payload: JSON.stringify({
              template_text: "Số cần tìm là {{blank_1}}.",
              answers: [{ blank_id: "blank_1", accepted_values: ["8"] }],
            }),
            hint: "Lấy 24 chia cho 3.",
            explanation: "Ta có $24 : 3 = 8$. Vậy số cần tìm là 8.",
            gameCompatible: true,
          },
        ],
      },
    },
  });

  // =========================================================================
  // CẤP 1 — LỚP 3 — TIẾNG VIỆT (Kết nối tri thức)
  // =========================================================================
  const chP3Viet1 = await prisma.chapter.create({
    data: {
      subjectId: pViet.id,
      grade: 3,
      textbookSeriesId: books.gdpt2018,
      title: "Chủ điểm 1: Em lớn lên từng ngày",
      description: "Mở rộng vốn từ chỉ sự vật, hoạt động, đặc điểm.",
      orderIndex: 1,
    },
  });

  await prisma.lesson.create({
    data: {
      chapterId: chP3Viet1.id,
      title: "Bài 1: Từ chỉ sự vật, hoạt động, đặc điểm",
      slug: "lop-3-tieng-viet-tu-chi-su-vat-hoat-dong",
      summary: "Phân biệt và sử dụng đúng 3 nhóm từ loại cơ bản trong Tiếng Việt lớp 3.",
      orderIndex: 1,
      status: "published",
      publishedAt: new Date(),
      createdById: teacher.id,
      updatedById: teacher.id,
      gameConfig: JSON.stringify({
        enabled: true,
        template: "flip_match",
        title: "Ghép đôi từ loại Tiếng Việt",
      }),
      theoryBlocks: {
        create: [
          {
            blockType: "objective",
            title: "Mục tiêu bài học",
            orderIndex: 1,
            content: JSON.stringify({
              items: [
                "Nhận biết được từ chỉ sự vật (người, đồ vật, cây cối, con vật).",
                "Phân biệt được từ chỉ hoạt động và từ chỉ đặc điểm.",
              ],
            }),
          },
          {
            blockType: "concept",
            title: "Ba nhóm từ quen thuộc",
            orderIndex: 2,
            content: JSON.stringify({
              html: "<ul><li><strong>Từ chỉ sự vật:</strong> gọi tên người, vật, con vật, cây cối (VD: <em>cô giáo, quyển sách, chú mèo, cây phượng</em>).</li><li><strong>Từ chỉ hoạt động:</strong> chỉ việc làm, cử động (VD: <em>chạy, đọc bài, viết, nhảy dây</em>).</li><li><strong>Từ chỉ đặc điểm:</strong> chỉ màu sắc, hình dáng, tính chất (VD: <em>xanh biếc, cao lớn, chăm chỉ</em>).</li></ul>",
              audio_url: "/uploads/sample-chime.wav",
            }),
          },
          {
            blockType: "worked_example",
            title: "Ví dụ phân loại từ trong câu",
            orderIndex: 3,
            content: JSON.stringify({
              problem: "Phân loại các từ in đậm trong câu: \"Chú mèo mướp đang nằm sưởi nắng ấm áp.\"",
              steps: "- \"Chú mèo mướp\", \"nắng\": gọi tên con vật, hiện tượng → Từ chỉ sự vật.\n- \"nằm\", \"sưởi\": chỉ việc làm → Từ chỉ hoạt động.\n- \"ấm áp\": chỉ tính chất → Từ chỉ đặc điểm.",
              result: "Nắm chắc câu hỏi: Cái gì? (Sự vật) — Làm gì? (Hoạt động) — Như thế nào? (Đặc điểm).",
            }),
          },
          {
            blockType: "summary",
            title: "Ghi nhớ nhanh",
            orderIndex: 4,
            content: JSON.stringify({
              items: [
                "Đặt câu hỏi 'Ai / Con gì / Cái gì?' để tìm từ chỉ sự vật.",
                "Đặt câu hỏi 'Làm gì?' để tìm từ chỉ hoạt động.",
                "Đặt câu hỏi 'Thế nào?' để tìm từ chỉ đặc điểm.",
              ],
            }),
          },
        ],
      },
      exercises: {
        create: [
          {
            questionType: "single_choice",
            difficulty: "easy",
            orderIndex: 1,
            prompt: JSON.stringify({ text: "Từ nào dưới đây là từ chỉ HOẠT ĐỘNG?" }),
            payload: JSON.stringify({
              options: [
                { id: "a", text: "Bút chì" },
                { id: "b", text: "Viết bài" },
                { id: "c", text: "Xinh xắn" },
                { id: "d", text: "Cây bàng" },
              ],
              correct_option_id: "b",
            }),
            hint: "Từ nào trả lời cho câu hỏi 'Làm gì?'",
            explanation: "'Viết bài' là từ chỉ hoạt động của con người. 'Bút chì', 'Cây bàng' là từ chỉ sự vật; 'Xinh xắn' là từ chỉ đặc điểm.",
            gameCompatible: true,
          },
          {
            questionType: "matching",
            difficulty: "medium",
            orderIndex: 2,
            prompt: JSON.stringify({ text: "Ghép mỗi từ ở cột trái với đúng nhóm từ ở cột phải:" }),
            payload: JSON.stringify({
              pairs: [
                { id: "m1", left_item: "Quyển vở", right_item: "Từ chỉ sự vật" },
                { id: "m2", left_item: "Chăm chỉ", right_item: "Từ chỉ đặc điểm" },
                { id: "m3", left_item: "Tưới cây", right_item: "Từ chỉ hoạt động" },
              ],
            }),
            hint: "Hỏi: Cái gì? Thế nào? Làm gì?",
            explanation: "Quyển vở (sự vật), Chăm chỉ (đặc điểm), Tưới cây (hoạt động).",
            gameCompatible: true,
          },
          {
            questionType: "ordering",
            difficulty: "medium",
            orderIndex: 3,
            prompt: JSON.stringify({ text: "Sắp xếp các từ sau thành câu hoàn chỉnh:" }),
            payload: JSON.stringify({
              items: [
                { id: "w1", text: "Những chú chim" },
                { id: "w2", text: "đang hót líu lo" },
                { id: "w3", text: "trên cành cây" },
                { id: "w4", text: "xanh mát." },
              ],
            }),
            hint: "Bắt đầu bằng từ chỉ sự vật 'Những chú chim'.",
            explanation: "Câu hoàn chỉnh: 'Những chú chim đang hót líu lo trên cành cây xanh mát.'",
            gameCompatible: true,
          },
        ],
      },
    },
  });

  // =========================================================================
  // CẤP 1 — LỚP 3 — TIẾNG ANH (Kết nối tri thức)
  // =========================================================================
  const chP3Eng1 = await prisma.chapter.create({
    data: {
      subjectId: pEng.id,
      grade: 3,
      textbookSeriesId: books.gdpt2018,
      title: "Unit 11: My Family",
      description: "Từ vựng thành viên gia đình và mẫu câu hỏi tuổi, giới thiệu người thân.",
      orderIndex: 1,
    },
  });

  await prisma.lesson.create({
    data: {
      chapterId: chP3Eng1.id,
      title: "Lesson 1: Family Members (Thành viên gia đình)",
      slug: "lop-3-tieng-anh-my-family",
      summary: "Học từ vựng father, mother, brother, sister và mẫu câu Who's this/that?",
      orderIndex: 1,
      status: "published",
      publishedAt: new Date(),
      createdById: teacher.id,
      updatedById: teacher.id,
      gameConfig: JSON.stringify({
        enabled: true,
        template: "flip_match",
        title: "Lật thẻ Từ vựng Gia đình",
      }),
      theoryBlocks: {
        create: [
          {
            blockType: "objective",
            title: "Mục tiêu bài học",
            orderIndex: 1,
            content: JSON.stringify({
              items: [
                "Đọc và nhớ nghĩa 4 từ: father, mother, brother, sister.",
                "Biết hỏi và trả lời: Who's this? — It's my...",
              ],
            }),
          },
          {
            blockType: "concept",
            title: "Từ vựng chính (Vocabulary)",
            orderIndex: 2,
            content: JSON.stringify({
              html: "<p>Quan sát hình minh họa các thành viên trong gia đình:</p><ul><li><strong>Father</strong> (/ˈfɑːðə/): Bố / Cha</li><li><strong>Mother</strong> (/ˈmʌðə/): Mẹ</li><li><strong>Brother</strong> (/ˈbrʌðə/): Anh trai / Em trai</li><li><strong>Sister</strong> (/ˈsɪstə/): Chị gái / Em gái</li></ul>",
              image_url: "/media/english-family.svg",
              audio_url: "/uploads/sample-chime.wav",
            }),
          },
          {
            blockType: "rule_callout",
            title: "Mẫu câu giao tiếp",
            orderIndex: 3,
            content: JSON.stringify({
              label: "Sentence Pattern",
              html: "<p><strong>Hỏi:</strong> Who's this? <em>(Đây là ai?)</em><br/><strong>Trả lời:</strong> It's my mother. <em>(Đây là mẹ của mình.)</em></p>",
            }),
          },
        ],
      },
      exercises: {
        create: [
          {
            questionType: "matching",
            difficulty: "easy",
            orderIndex: 1,
            prompt: JSON.stringify({ text: "Nối từ Tiếng Anh với nghĩa Tiếng Việt tương ứng:" }),
            payload: JSON.stringify({
              pairs: [
                { id: "e1", left_item: "Father", right_item: "Bố" },
                { id: "e2", left_item: "Mother", right_item: "Mẹ" },
                { id: "e3", left_item: "Brother", right_item: "Anh / Em trai" },
                { id: "e4", left_item: "Sister", right_item: "Chị / Em gái" },
              ],
            }),
            hint: "Nhớ lại bức tranh gia đình ở phần Lý thuyết nhé!",
            explanation: "Father = Bố, Mother = Mẹ, Brother = Anh/Em trai, Sister = Chị/Em gái.",
            gameCompatible: true,
          },
          {
            questionType: "fill_in_blank",
            difficulty: "medium",
            orderIndex: 2,
            prompt: JSON.stringify({ text: "Hoàn thành đoạn hội thoại sau:" }),
            payload: JSON.stringify({
              template_text: "A: {{blank_1}}'s this? — B: It's {{blank_2}} sister.",
              answers: [
                { blank_id: "blank_1", accepted_values: ["Who", "who"] },
                { blank_id: "blank_2", accepted_values: ["my"] },
              ],
            }),
            hint: "Từ để hỏi 'Ai' trong Tiếng Anh là Who.",
            explanation: "Mẫu câu chuẩn là: Who's this? — It's my sister.",
            gameCompatible: true,
          },
        ],
      },
    },
  });

  // =========================================================================
  // CẤP 2 — LỚP 7 — TOÁN (Kết nối tri thức)
  // =========================================================================
  const chS7Math1 = await prisma.chapter.create({
    data: {
      subjectId: sMath.id,
      grade: 7,
      textbookSeriesId: books.gdpt2018,
      title: "Chương I: Số hữu tỉ",
      description: "Tập hợp số hữu tỉ Q, cộng trừ nhân chia và lũy thừa số hữu tỉ.",
      orderIndex: 1,
    },
  });

  const chS7Math2 = await prisma.chapter.create({
    data: {
      subjectId: sMath.id,
      grade: 7,
      textbookSeriesId: books.gdpt2018,
      title: "Chương III: Góc và đường thẳng song song",
      description: "Góc ở vị trí đặc biệt, tia phân giác và dấu hiệu nhận biết hai đường thẳng song song.",
      orderIndex: 2,
    },
  });

  const lessonS7Math1 = await prisma.lesson.create({
    data: {
      chapterId: chS7Math1.id,
      title: "Bài 1: Tập hợp các số hữu tỉ",
      slug: "lop-7-toan-tap-hop-so-huu-ti",
      summary: "Khái niệm số hữu tỉ, biểu diễn số hữu tỉ trên trục số và so sánh hai số hữu tỉ.",
      orderIndex: 1,
      status: "published",
      publishedAt: new Date(),
      createdById: teacher.id,
      updatedById: teacher.id,
      gameConfig: JSON.stringify({
        enabled: true,
        template: "train_sort",
        title: "Sắp xếp số hữu tỉ trên trục số",
      }),
      theoryBlocks: {
        create: [
          {
            blockType: "objective",
            title: "Mục tiêu cần đạt",
            orderIndex: 1,
            content: JSON.stringify({
              items: [
                "Nhận biết được khái niệm số hữu tỉ và kí hiệu tập hợp $\\mathbb{Q}$.",
                "Biết cách biểu diễn số hữu tỉ trên trục số và tìm số đối của một số hữu tỉ.",
                "So sánh được hai số hữu tỉ bất kì bằng cách đưa về cùng mẫu dương.",
              ],
            }),
          },
          {
            blockType: "rule_callout",
            title: "Định nghĩa Số hữu tỉ",
            orderIndex: 2,
            content: JSON.stringify({
              label: "Định nghĩa cốt lõi",
              formula: "x = \\frac{a}{b} \\quad (a, b \\in \\mathbb{Z},\\ b \\neq 0)",
              html: "<p><strong>Số hữu tỉ</strong> là số viết được dưới dạng phân số $\\frac{a}{b}$ với $a, b \\in \\mathbb{Z}$ và $b \\neq 0$. Tập hợp các số hữu tỉ được kí hiệu là $\\mathbb{Q}$.</p>",
            }),
          },
          {
            blockType: "concept",
            title: "Tính chất & Số đối trên trục số",
            orderIndex: 3,
            content: JSON.stringify({
              html: "<p>Mọi số nguyên $n$ đều là số hữu tỉ vì $n = \\frac{n}{1}$. Các phân số bằng nhau biểu diễn cùng một số hữu tỉ.</p><p>Trên trục số, hai số hữu tỉ $x$ và $-x$ nằm về hai phía của điểm $0$ và cách đều điểm $0$; ta gọi chúng là <strong>hai số đối nhau</strong>.</p>",
            }),
          },
          {
            blockType: "worked_example",
            title: "Ví dụ mẫu: So sánh hai số hữu tỉ âm",
            orderIndex: 4,
            content: JSON.stringify({
              problem: "So sánh hai số hữu tỉ $x = -0,75$ và $y = \\frac{-4}{5}$.",
              steps: "Bước 1: Đổi $x = -0,75 = \\frac{-75}{100} = \\frac{-3}{4}$.\nBước 2: Quy đồng mẫu dương chung là $20$:\n$\\frac{-3}{4} = \\frac{-15}{20}$ và $\\frac{-4}{5} = \\frac{-16}{20}$.\nBước 3: Vì $-15 > -16$ và $20 > 0$ nên $\\frac{-15}{20} > \\frac{-16}{20}$.",
              result: "Kết luận: $-0,75 > \\frac{-4}{5}$.",
            }),
          },
          {
            blockType: "summary",
            title: "Tóm tắt kiến thức",
            orderIndex: 5,
            content: JSON.stringify({
              items: [
                "Mọi số nguyên, số thập phân hữu hạn, hỗn số đều thuộc $\\mathbb{Q}$.",
                "Nếu $x < y$ thì trên trục số nằm ngang, điểm $x$ nằm bên trái điểm $y$.",
              ],
            }),
          },
        ],
      },
      exercises: {
        create: [
          {
            questionType: "single_choice",
            difficulty: "easy",
            orderIndex: 1,
            prompt: JSON.stringify({ text: "Kí hiệu tập hợp các số hữu tỉ là gì?" }),
            payload: JSON.stringify({
              options: [
                { id: "a", text: "$\\mathbb{N}$" },
                { id: "b", text: "$\\mathbb{Z}$" },
                { id: "c", text: "$\\mathbb{Q}$" },
                { id: "d", text: "$\\mathbb{R}$" },
              ],
              correct_option_id: "c",
            }),
            hint: "Chữ cái đầu của từ Quotient (thương).",
            explanation: "$\\mathbb{N}$ là số tự nhiên, $\\mathbb{Z}$ là số nguyên, $\\mathbb{Q}$ là tập hợp số hữu tỉ.",
            gameCompatible: true,
          },
          {
            questionType: "multiple_choice",
            difficulty: "medium",
            orderIndex: 2,
            prompt: JSON.stringify({ text: "Những khẳng định nào sau đây là ĐÚNG?" }),
            payload: JSON.stringify({
              options: [
                { id: "a", text: "$0 \\in \\mathbb{Q}$" },
                { id: "b", text: "$-2,5 \\notin \\mathbb{Q}$" },
                { id: "c", text: "$\\frac{3}{0}$ là một số hữu tỉ" },
                { id: "d", text: "$1\\frac{2}{3} \\in \\mathbb{Q}$" },
              ],
              correct_option_ids: ["a", "d"],
            }),
            hint: "Kiểm tra điều kiện mẫu số $b \\neq 0$ và dạng viết phân số.",
            explanation: "$0 = \\frac{0}{1} \\in \\mathbb{Q}$ và $1\\frac{2}{3} = \\frac{5}{3} \\in \\mathbb{Q}$. Còn $-2,5 = \\frac{-5}{2} \\in \\mathbb{Q}$ và $\\frac{3}{0}$ không xác định vì mẫu bằng 0.",
            gameCompatible: false,
          },
          {
            questionType: "fill_in_blank",
            difficulty: "easy",
            orderIndex: 3,
            prompt: JSON.stringify({ text: "Tìm số đối của các số hữu tỉ sau:" }),
            payload: JSON.stringify({
              template_text: "Số đối của $\\frac{-3}{7}$ là {{blank_1}} và số đối của $2,5$ là {{blank_2}}.",
              answers: [
                { blank_id: "blank_1", accepted_values: ["3/7", "+3/7"] },
                { blank_id: "blank_2", accepted_values: ["-2,5", "-2.5", "-5/2"] },
              ],
            }),
            hint: "Đổi dấu của số hữu tỉ đã cho.",
            explanation: "Số đối của $\\frac{-3}{7}$ là $\\frac{3}{7}$ (`3/7`); số đối của $2,5$ là $-2,5$.",
            gameCompatible: true,
          },
          {
            questionType: "matching",
            difficulty: "medium",
            orderIndex: 4,
            prompt: JSON.stringify({ text: "Ghép mỗi số ở cột trái với dạng phân số tối giản tương ứng:" }),
            payload: JSON.stringify({
              pairs: [
                { id: "q1", left_item: "0,5", right_item: "$\\frac{1}{2}$" },
                { id: "q2", left_item: "-0,25", right_item: "$\\frac{-1}{4}$" },
                { id: "q3", left_item: "1,5", right_item: "$\\frac{3}{2}$" },
              ],
            }),
            hint: "Viết dưới dạng phân số mẫu 10 hoặc 100 rồi rút gọn.",
            explanation: "$0,5 = \\frac{5}{10} = \\frac{1}{2}$; $-0,25 = \\frac{-25}{100} = \\frac{-1}{4}$; $1,5 = \\frac{15}{10} = \\frac{3}{2}$.",
            gameCompatible: true,
          },
          {
            questionType: "ordering",
            difficulty: "hard",
            orderIndex: 5,
            prompt: JSON.stringify({ text: "Sắp xếp các số hữu tỉ sau theo thứ tự TĂNG DẦN:" }),
            payload: JSON.stringify({
              items: [
                { id: "s1", text: "$\\frac{-3}{2}$" },
                { id: "s2", text: "$-0,5$" },
                { id: "s3", text: "$0$" },
                { id: "s4", text: "$\\frac{3}{4}$" },
              ],
            }),
            hint: "Đưa các số về dạng thập phân: -1,5; -0,5; 0; 0,75.",
            explanation: "Ta có $\\frac{-3}{2} = -1,5 < -0,5 < 0 < 0,75 = \\frac{3}{4}$.",
            gameCompatible: true,
          },
        ],
      },
    },
    include: { exercises: true },
  });

  await prisma.lesson.create({
    data: {
      chapterId: chS7Math2.id,
      title: "Bài 8: Hai góc đối đỉnh",
      slug: "lop-7-toan-hai-goc-doi-dinh",
      summary: "Nhận biết hai góc đối đỉnh và vận dụng tính chất hai góc đối đỉnh bằng nhau.",
      orderIndex: 1,
      status: "published",
      publishedAt: new Date(),
      createdById: teacher.id,
      updatedById: teacher.id,
      theoryBlocks: {
        create: [
          {
            blockType: "concept",
            title: "Khái niệm hai góc đối đỉnh",
            orderIndex: 1,
            content: JSON.stringify({
              html: "<p>Hai góc đối đỉnh là hai góc mà mỗi cạnh của góc này là <strong>tia đối</strong> của một cạnh của góc kia.</p>",
              image_url: "/media/geometry-opposite-angles.svg",
              caption: "Ô₁ và Ô₃ là hai góc đối đỉnh; Ô₂ và Ô₄ là hai góc đối đỉnh",
            }),
          },
          {
            blockType: "rule_callout",
            title: "Tính chất hai góc đối đỉnh",
            orderIndex: 2,
            content: JSON.stringify({
              label: "Định lí",
              formula: "\\widehat{O_1} = \\widehat{O_3} \\quad \\text{và} \\quad \\widehat{O_2} = \\widehat{O_4}",
              html: "<p><strong>Hai góc đối đỉnh thì bằng nhau.</strong></p>",
            }),
          },
        ],
      },
      exercises: {
        create: [
          {
            questionType: "fill_in_blank",
            difficulty: "medium",
            orderIndex: 1,
            prompt: JSON.stringify({ text: "Hai đường thẳng cắt nhau tạo thành 4 góc. Biết $\\widehat{O_1} = 55^\\circ$, hãy tính số đo góc đối đỉnh $\\widehat{O_3}$ và góc kề bù $\\widehat{O_2}$:" }),
            payload: JSON.stringify({
              template_text: "$\\widehat{O_3}$ = {{blank_1}} độ và $\\widehat{O_2}$ = {{blank_2}} độ.",
              answers: [
                { blank_id: "blank_1", accepted_values: ["55"] },
                { blank_id: "blank_2", accepted_values: ["125"] },
              ],
            }),
            hint: "Hai góc đối đỉnh bằng nhau; hai góc kề bù có tổng bằng 180 độ.",
            explanation: "$\\widehat{O_3} = \\widehat{O_1} = 55^\\circ$. Còn $\\widehat{O_2} = 180^\\circ - 55^\\circ = 125^\\circ$.",
            gameCompatible: true,
          },
        ],
      },
    },
  });

  // In-review lesson for Admin workflow demo
  await prisma.lesson.create({
    data: {
      chapterId: chS7Math2.id,
      title: "Bài 9: Hai đường thẳng song song (Chờ duyệt)",
      slug: "lop-7-toan-hai-duong-thang-song-song",
      summary: "Dấu hiệu nhận biết hai đường thẳng song song qua góc so le trong và đồng vị.",
      orderIndex: 2,
      status: "in_review",
      createdById: teacher.id,
      updatedById: teacher.id,
      theoryBlocks: {
        create: [
          {
            blockType: "objective",
            title: "Mục tiêu bài học",
            orderIndex: 1,
            content: JSON.stringify({
              items: ["Nhận biết cặp góc so le trong, cặp góc đồng vị.", "Nắm vững dấu hiệu nhận biết hai đường thẳng song song."],
            }),
          },
        ],
      },
    },
  });

  // =========================================================================
  // CẤP 2 — LỚP 7 — NGỮ VĂN & TIẾNG ANH (Kết nối tri thức)
  // =========================================================================
  const chS7Lit1 = await prisma.chapter.create({
    data: {
      subjectId: sLit.id,
      grade: 7,
      textbookSeriesId: books.gdpt2018,
      title: "Bài 1: Bầu trời tuổi thơ — Thực hành Tiếng Việt",
      description: "Phó từ, mở rộng thành phần chính của câu bằng cụm từ.",
      orderIndex: 1,
    },
  });

  await prisma.lesson.create({
    data: {
      chapterId: chS7Lit1.id,
      title: "Thực hành Tiếng Việt: Phó từ",
      slug: "lop-7-ngu-van-pho-tu",
      summary: "Nhận diện phó từ đi kèm động từ, tính từ và phân loại ý nghĩa của phó từ.",
      orderIndex: 1,
      status: "published",
      publishedAt: new Date(),
      createdById: teacher.id,
      updatedById: teacher.id,
      theoryBlocks: {
        create: [
          {
            blockType: "objective",
            title: "Mục tiêu bài học",
            orderIndex: 1,
            content: JSON.stringify({
              items: [
                "Hiểu khái niệm phó từ và vị trí của phó từ trong cụm động từ, cụm tính từ.",
                "Phân biệt các nhóm ý nghĩa: thời gian, mức độ, phủ định, cầu khiến, tần suất.",
              ],
            }),
          },
          {
            blockType: "rule_callout",
            title: "Khái niệm Phó từ",
            orderIndex: 2,
            content: JSON.stringify({
              label: "Ngữ pháp trọng tâm",
              html: "<p><strong>Phó từ</strong> là những từ chuyên đi kèm với <strong>động từ</strong> hoặc <strong>tính từ</strong> để bổ sung ý nghĩa cho động từ, tính từ đó (như: <em>đã, đang, sẽ, rất, hơi, quá, không, chưa, đừng, hãy...</em>).</p>",
            }),
          },
          {
            blockType: "worked_example",
            title: "Ví dụ phân tích ngữ cảnh",
            orderIndex: 3,
            content: JSON.stringify({
              problem: "Xác định các phó từ trong câu: \"Bầu trời mùa thu rất xanh và gió đã bắt đầu se lạnh.\"",
              steps: "- \"rất\" đi kèm tính từ \"xanh\" → Phó từ chỉ mức độ.\n- \"đã\" đi kèm động từ \"bắt đầu\" → Phó từ chỉ quan hệ thời gian.",
              result: "Có 2 phó từ là: 'rất' và 'đã'.",
            }),
          },
        ],
      },
      exercises: {
        create: [
          {
            questionType: "single_choice",
            difficulty: "easy",
            orderIndex: 1,
            prompt: JSON.stringify({ text: "Phó từ thường chuyên đi kèm với loại từ nào?" }),
            payload: JSON.stringify({
              options: [
                { id: "a", text: "Danh từ và đại từ" },
                { id: "b", text: "Động từ và tính từ" },
                { id: "c", text: "Số từ và lượng từ" },
                { id: "d", text: "Quan hệ từ" },
              ],
              correct_option_id: "b",
            }),
            hint: "Thử ghép từ 'rất' hoặc 'đang' trước một từ.",
            explanation: "Phó từ chuyên đi kèm động từ, tính từ để bổ sung ý nghĩa về thời gian, mức độ, phủ định, cầu khiến...",
            gameCompatible: true,
          },
          {
            questionType: "matching",
            difficulty: "medium",
            orderIndex: 2,
            prompt: JSON.stringify({ text: "Ghép phó từ với nhóm ý nghĩa đúng:" }),
            payload: JSON.stringify({
              pairs: [
                { id: "v1", left_item: "đã, đang, sẽ", right_item: "Chỉ thời gian" },
                { id: "v2", left_item: "rất, hơi, quá", right_item: "Chỉ mức độ" },
                { id: "v3", left_item: "không, chưa, chẳng", right_item: "Chỉ sự phủ định" },
                { id: "v4", left_item: "hãy, đừng, chớ", right_item: "Chỉ sự cầu khiến" },
              ],
            }),
            hint: "Xét tác dụng của từng nhóm từ khi đặt vào câu.",
            explanation: "đã/đang/sẽ (thời gian); rất/hơi/quá (mức độ); không/chưa/chẳng (phủ định); hãy/đừng/chớ (cầu khiến).",
            gameCompatible: true,
          },
        ],
      },
    },
  });

  const chS7Eng1 = await prisma.chapter.create({
    data: {
      subjectId: sEng.id,
      grade: 7,
      textbookSeriesId: books.gdpt2018,
      title: "Unit 1: Hobbies",
      description: "Present simple tense & verbs of liking + V-ing.",
      orderIndex: 1,
    },
  });

  await prisma.lesson.create({
    data: {
      chapterId: chS7Eng1.id,
      title: "Grammar: Present Simple & Verbs of Liking",
      slug: "lop-7-tieng-anh-hobbies-present-simple",
      summary: "Ôn tập thì Hiện tại đơn và cấu trúc love/like/enjoy/hate + V-ing.",
      orderIndex: 1,
      status: "published",
      publishedAt: new Date(),
      createdById: teacher.id,
      updatedById: teacher.id,
      theoryBlocks: {
        create: [
          {
            blockType: "objective",
            title: "Lesson Objectives",
            orderIndex: 1,
            content: JSON.stringify({
              items: [
                "Use the Present Simple tense correctly for habits and timetables.",
                "Use verbs of liking/disliking (like, love, enjoy, hate) followed by V-ing.",
              ],
            }),
          },
          {
            blockType: "rule_callout",
            title: "Cấu trúc Verbs of Liking",
            orderIndex: 2,
            content: JSON.stringify({
              label: "Grammar Rule",
              html: "<p>Sau các động từ chỉ sở thích như <strong>like, love, enjoy, hate</strong>, động từ theo sau thường ở dạng <strong>V-ing</strong>.<br/><em>Ví dụ:</em> My brother <strong>enjoys collecting</strong> stamps.</p>",
            }),
          },
        ],
      },
      exercises: {
        create: [
          {
            questionType: "single_choice",
            difficulty: "easy",
            orderIndex: 1,
            prompt: JSON.stringify({ text: "My sister enjoys _______ models in her free time." }),
            payload: JSON.stringify({
              options: [
                { id: "a", text: "make" },
                { id: "b", text: "making" },
                { id: "c", text: "to making" },
                { id: "d", text: "made" },
              ],
              correct_option_id: "b",
            }),
            hint: "enjoy + V-ing.",
            explanation: "Động từ 'enjoy' luôn đi kèm với V-ing → 'enjoy making'.",
            gameCompatible: true,
          },
          {
            questionType: "ordering",
            difficulty: "medium",
            orderIndex: 2,
            prompt: JSON.stringify({ text: "Sắp xếp các từ thành câu Tiếng Anh đúng ngữ pháp:" }),
            payload: JSON.stringify({
              items: [
                { id: "e1", text: "The train" },
                { id: "e2", text: "leaves" },
                { id: "e3", text: "at 7 a.m." },
                { id: "e4", text: "every morning." },
              ],
            }),
            hint: "Subject + Verb (Present Simple for timetable) + Time.",
            explanation: "Thì hiện tại đơn dùng cho lịch trình: 'The train leaves at 7 a.m. every morning.'",
            gameCompatible: true,
          },
        ],
      },
    },
  });

  // Draft lesson for Admin testing
  await prisma.lesson.create({
    data: {
      chapterId: chS7Eng1.id,
      title: "Unit 2: Healthy Living Vocabulary (Bản nháp)",
      slug: "lop-7-tieng-anh-healthy-living-draft",
      summary: "Từ vựng về sức khỏe và lời khuyên nên/không nên.",
      orderIndex: 2,
      status: "draft",
      createdById: teacher.id,
      updatedById: teacher.id,
    },
  });

  // 4a. Seed full Cấp 1 (Lớp 1–5) sample lessons across Toán, Tiếng Việt, Tiếng Anh
  await seedCap1ExtraData({
    prisma,
    teacherId: teacher.id,
    pMathId: pMath.id,
    pVietId: pViet.id,
    pEngId: pEng.id,
    books,
  });

  // 4b. Seed full Cấp 2 (Lớp 6–9) chapters, lessons, exercises & exams
  await seedCap2FullData({
    prisma,
    teacherId: teacher.id,
    student2Id: student2.id,
    sMathId: sMath.id,
    sLitId: sLit.id,
    sEngId: sEng.id,
    books,
    existingS7Math1ExIds: lessonS7Math1.exercises.map((e) => e.id),
  });

  // 5. Seed initial StudentProgress & ExerciseAttempt for demo students
  await prisma.studentProgress.create({
    data: {
      userId: student1.id,
      lessonId: lessonP3Math1.id,
      theoryCompleted: true,
      theoryLastBlock: 5,
      bestScore: 100,
      status: "completed",
    },
  });

  await prisma.studentProgress.create({
    data: {
      userId: student2.id,
      lessonId: lessonS7Math1.id,
      theoryCompleted: true,
      theoryLastBlock: 5,
      bestScore: 80,
      status: "completed",
    },
  });

  await prisma.exerciseAttempt.create({
    data: {
      userId: student2.id,
      lessonId: lessonS7Math1.id,
      score: 80,
      correctCount: 4,
      totalQuestions: 5,
      durationSeconds: 142,
      answersDetail: JSON.stringify([]),
    },
  });

  await prisma.lessonRevision.create({
    data: {
      lessonId: lessonS7Math1.id,
      editorId: teacher.id,
      action: "status_change",
      note: "Xuất bản bài học Tập hợp các số hữu tỉ (GDPT 2018)",
      snapshot: JSON.stringify({ status: "published" }),
    },
  });

  console.log("Seed completed successfully!");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
