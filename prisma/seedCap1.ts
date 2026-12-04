import type { PrismaClient } from "@prisma/client";
import type { GameTemplate } from "../src/types/curriculum";

interface SeedCap1Context {
  prisma: PrismaClient;
  teacherId: string;
  pMathId: string;
  pVietId: string;
  pEngId: string;
  books: Record<string, string>;
}

interface Cap1LessonSample {
  subjectId: string;
  grade: number;
  bookCode: string;
  chapterTitle: string;
  chapterDesc: string;
  orderIndex: number;
  title: string;
  slug: string;
  summary: string;
  gameTemplate: GameTemplate;
  gameTitle: string;
  theory: {
    objectives: string[];
    conceptTitle: string;
    conceptHtml: string;
    conceptImage?: string;
    conceptAudio?: string;
    conceptCaption?: string;
    ruleTitle: string;
    ruleLabel: string;
    ruleFormula?: string;
    ruleHtml: string;
    exampleTitle: string;
    exampleProblem: string;
    exampleSteps: string;
    exampleResult: string;
    summaryItems: string[];
  };
  exercises: {
    questionType:
      | "single_choice"
      | "multiple_choice"
      | "fill_in_blank"
      | "matching"
      | "ordering";
    difficulty: "easy" | "medium" | "hard";
    promptText: string;
    payload: Record<string, unknown>;
    hint: string;
    explanation: string;
    gameCompatible: boolean;
  }[];
}

export async function seedCap1ExtraData(ctx: SeedCap1Context) {
  const { prisma, teacherId, pMathId, pVietId, pEngId, books } = ctx;

  // Register additional media assets for Cấp 1
  await prisma.mediaAsset.createMany({
    data: [
      {
        fileUrl: "/media/math-fraction-pizza.svg",
        fileType: "image",
        fileName: "Minh họa Phân số hình tròn.svg",
        mimeType: "image/svg+xml",
        fileSize: 1200,
        uploadedById: teacherId,
      },
      {
        fileUrl: "/media/english-colors.svg",
        fileType: "image",
        fileName: "Từ vựng Màu sắc Tiếng Anh.svg",
        mimeType: "image/svg+xml",
        fileSize: 1100,
        uploadedById: teacherId,
      },
    ],
  });

  const samples: Cap1LessonSample[] = [
    // =========================================================================
    // LỚP 1 — TOÁN, TIẾNG VIỆT, TIẾNG ANH
    // =========================================================================
    {
      subjectId: pMathId,
      grade: 1,
      bookCode: "kntt",
      chapterTitle: "Chủ đề 2: Phép cộng, phép trừ trong phạm vi 10",
      chapterDesc: "Làm quen với phép cộng, tách gộp số trong phạm vi 10.",
      orderIndex: 1,
      title: "Bài 1: Phép cộng trong phạm vi 10",
      slug: "lop-1-toan-phep-cong-pham-vi-10",
      summary: "Biết ý nghĩa gộp lại của phép cộng và tính nhẩm nhanh các phép cộng có kết quả đến 10.",
      gameTemplate: "obstacle_run",
      gameTitle: "Chú ếch nhảy qua suối — Cộng trong phạm vi 10",
      theory: {
        objectives: [
          "Nhận biết được ý nghĩa của phép cộng là gộp hai nhóm đồ vật lại.",
          "Tính đúng các phép cộng trong phạm vi 10.",
        ],
        conceptTitle: "Gộp lại bằng bao nhiêu?",
        conceptHtml:
          "<p>Bên trái có <strong>3 quả táo đỏ</strong>, bên phải có <strong>2 quả táo xanh</strong>. Gộp tất cả lại ta có <strong>5 quả táo</strong>.</p><p>Ta viết phép tính cộng: <strong>$3 + 2 = 5$</strong> (đọc là: Ba cộng hai bằng năm).</p>",
        conceptAudio: "/uploads/sample-chime.wav",
        ruleTitle: "Ghi nhớ dấu cộng (+)",
        ruleLabel: "Quy tắc tách - gộp",
        ruleFormula: "a + b = b + a",
        ruleHtml:
          "<p>Khi đổi chỗ hai số trong phép cộng thì kết quả <strong>không thay đổi</strong>: ví dụ $3 + 4 = 4 + 3 = 7$.</p>",
        exampleTitle: "Ví dụ mẫu: Đếm số bạn nhỏ",
        exampleProblem: "Trên sân có 4 bạn đang chơi nhảy dây, thêm 3 bạn nữa chạy tới. Hỏi có tất cả mấy bạn?",
        exampleSteps:
          "Bước 1: Ban đầu có 4 bạn.\nBước 2: Thêm 3 bạn nữa, ta làm phép cộng: 4 + 3 = 7.",
        exampleResult: "Đáp số: 7 bạn.",
        summaryItems: [
          "Phép cộng dùng để tìm tổng số khi gộp hay thêm vào.",
          "Nhớ các cặp số cộng lại bằng 10: 1+9, 2+8, 3+7, 4+6, 5+5.",
        ],
      },
      exercises: [
        {
          questionType: "single_choice",
          difficulty: "easy",
          promptText: "Kết quả của phép tính $4 + 3$ là bao nhiêu?",
          payload: {
            options: [
              { id: "a", text: "6" },
              { id: "b", text: "7" },
              { id: "c", text: "8" },
              { id: "d", text: "5" },
            ],
            correct_option_id: "b",
          },
          hint: "Đếm tiếp từ 4 thêm 3 đơn vị: 5, 6, 7.",
          explanation: "Ta có $4 + 3 = 7$.",
          gameCompatible: true,
        },
        {
          questionType: "fill_in_blank",
          difficulty: "easy",
          promptText: "Điền số thích hợp để được tổng bằng 10:",
          payload: {
            template_text: "6 + {{blank_1}} = 10",
            answers: [{ blank_id: "blank_1", accepted_values: ["4"] }],
          },
          hint: "6 cộng mấy thì được 10?",
          explanation: "Vì $6 + 4 = 10$ nên số cần điền là 4.",
          gameCompatible: true,
        },
        {
          questionType: "matching",
          difficulty: "medium",
          promptText: "Ghép phép tính với kết quả đúng:",
          payload: {
            pairs: [
              { id: "p1", left_item: "2 + 3", right_item: "5" },
              { id: "p2", left_item: "5 + 4", right_item: "9" },
              { id: "p3", left_item: "1 + 7", right_item: "8" },
            ],
          },
          hint: "Tính nhẩm từng phép tính rồi nối với số tương ứng.",
          explanation: "2+3=5; 5+4=9; 1+7=8.",
          gameCompatible: true,
        },
        {
          questionType: "ordering",
          difficulty: "medium",
          promptText: "Sắp xếp các kết quả từ BÉ đến LỚN:",
          payload: {
            items: [
              { id: "o1", text: "1 + 2" },
              { id: "o2", text: "3 + 3" },
              { id: "o3", text: "4 + 5" },
            ],
          },
          hint: "1+2=3, 3+3=6, 4+5=9.",
          explanation: "Thứ tự đúng: 1 + 2 (3) < 3 + 3 (6) < 4 + 5 (9).",
          gameCompatible: true,
        },
      ],
    },
    {
      subjectId: pVietId,
      grade: 1,
      bookCode: "ctst",
      chapterTitle: "Chủ đề 5: Ở nhà",
      chapterDesc: "Làm quen các vần kết thúc bằng âm n và luyện đọc từ ứng dụng.",
      orderIndex: 1,
      title: "Bài 1: Làm quen vần an – ăn – ân",
      slug: "lop-1-tieng-viet-van-an-an-an",
      summary: "Nhận biết cấu tạo vần an, ăn, ân và ghép tiếng, tìm từ chứa vần đúng.",
      gameTemplate: "flip_match",
      gameTitle: "Lật thẻ Ghép vần an · ăn · ân",
      theory: {
        objectives: [
          "Đọc trơn được các vần an, ăn, ân và tiếng có chứa vần mới.",
          "Phân biệt đúng chữ cái đầu vần: a, ă, â.",
        ],
        conceptTitle: "Cấu tạo 3 vần: an, ăn, ân",
        conceptHtml:
          "<ul><li><strong>Vần an:</strong> âm <em>a</em> đứng trước, âm <em>n</em> đứng sau (VD: <em>bàn, bạn, lan</em>).</li><li><strong>Vần ăn:</strong> âm <em>ă</em> đứng trước, âm <em>n</em> đứng sau (VD: <em>khăn, măng, trăng</em>).</li><li><strong>Vần ân:</strong> âm <em>â</em> đứng trước, âm <em>n</em> đứng sau (VD: <em>sân, cân, bàn chân</em>).</li></ul>",
        conceptAudio: "/uploads/sample-chime.wav",
        ruleTitle: "Mẹo phân biệt nhanh",
        ruleLabel: "Nhìn dấu mũ & trăng khuyết",
        ruleHtml:
          "<p>Chữ <strong>a</strong> không có mũ; chữ <strong>ă</strong> có dấu trăng khuyết ngửa lên; chữ <strong>â</strong> có chiếc mũ nhọn đội trên đầu!</p>",
        exampleTitle: "Ví dụ đánh vần",
        exampleProblem: "Đánh vần tiếng \"khăn\" và tiếng \"sân\".",
        exampleSteps:
          "- kh + ăn → khờ - ăn - khăn (thanh ngang)\n- s + ân → sờ - ân - sân (thanh ngang)",
        exampleResult: "Từ gợi ý: khăn rằn, sân trường.",
        summaryItems: [
          "an: cái bàn, hoa lan.",
          "ăn: chiếc khăn, vầng trăng.",
          "ân: cái cân, sân nhà.",
        ],
      },
      exercises: [
        {
          questionType: "single_choice",
          difficulty: "easy",
          promptText: "Tiếng nào dưới đây chứa vần \"ân\"?",
          payload: {
            options: [
              { id: "a", text: "Cái bàn" },
              { id: "b", text: "Sân chơi" },
              { id: "c", text: "Khăn mặt" },
              { id: "d", text: "Hoa lan" },
            ],
            correct_option_id: "b",
          },
          hint: "Tìm chữ có âm â đứng trước n.",
          explanation: "Tiếng 'sân' trong 'Sân chơi' gồm âm đầu s và vần ân.",
          gameCompatible: true,
        },
        {
          questionType: "matching",
          difficulty: "easy",
          promptText: "Ghép vần ở cột trái với từ chứa vần đó ở cột phải:",
          payload: {
            pairs: [
              { id: "p1", left_item: "Vần an", right_item: "Cái bàn" },
              { id: "p2", left_item: "Vần ăn", right_item: "Cái khăn" },
              { id: "p3", left_item: "Vần ân", right_item: "Bàn chân" },
            ],
          },
          hint: "Nhìn kĩ chữ a, ă, â trong mỗi từ.",
          explanation: "bàn (an), khăn (ăn), chân (ân).",
          gameCompatible: true,
        },
        {
          questionType: "fill_in_blank",
          difficulty: "medium",
          promptText: "Điền vần thích hợp (an, ăn hoặc ân) vào chỗ trống:",
          payload: {
            template_text: "Bé quàng chiếc kh{{blank_1}} ấm.",
            answers: [{ blank_id: "blank_1", accepted_values: ["ăn"] }],
          },
          hint: "Từ 'chiếc khăn' viết với vần nào?",
          explanation: "Tiếng 'khăn' ghép từ kh + ăn.",
          gameCompatible: true,
        },
      ],
    },
    {
      subjectId: pEngId,
      grade: 1,
      bookCode: "kntt",
      chapterTitle: "Unit 3: At the Street Market — Colors",
      chapterDesc: "Làm quen tên các màu sắc cơ bản trong Tiếng Anh.",
      orderIndex: 1,
      title: "Lesson 1: Colors (Màu sắc quanh em)",
      slug: "lop-1-tieng-anh-colors",
      summary: "Học 4 từ chỉ màu sắc: Red, Blue, Yellow, Green và mẫu câu It's red.",
      gameTemplate: "flip_match",
      gameTitle: "Lật thẻ Màu sắc Tiếng Anh",
      theory: {
        objectives: [
          "Nhận biết và đọc đúng 4 màu: Red, Blue, Yellow, Green.",
          "Nói được câu đơn giản: It is + màu sắc.",
        ],
        conceptTitle: "Từ vựng Màu sắc (Colors)",
        conceptHtml:
          "<ul><li><strong>Red</strong>: Màu đỏ</li><li><strong>Blue</strong>: Màu xanh dương</li><li><strong>Yellow</strong>: Màu vàng</li><li><strong>Green</strong>: Màu xanh lá cây</li></ul>",
        conceptImage: "/media/english-colors.svg",
        conceptAudio: "/uploads/sample-chime.wav",
        conceptCaption: "4 màu sắc quen thuộc: Red, Blue, Yellow, Green",
        ruleTitle: "Mẫu câu giới thiệu màu",
        ruleLabel: "Sentence Pattern",
        ruleHtml:
          "<p><strong>Hỏi:</strong> What color is it? <em>(Đây là màu gì?)</em><br/><strong>Trả lời:</strong> It's <strong>yellow</strong>. <em>(Nó màu vàng.)</em></p>",
        exampleTitle: "Ví dụ giao tiếp",
        exampleProblem: "Bạn nhỏ cầm quả bóng màu đỏ và nói bằng Tiếng Anh.",
        exampleSteps: "Màu đỏ là 'Red'. Dùng mẫu câu 'It's ...'",
        exampleResult: "It's red!",
        summaryItems: [
          "Red = Đỏ, Blue = Xanh dương.",
          "Yellow = Vàng, Green = Xanh lá.",
        ],
      },
      exercises: [
        {
          questionType: "matching",
          difficulty: "easy",
          promptText: "Nối từ Tiếng Anh với màu Tiếng Việt đúng:",
          payload: {
            pairs: [
              { id: "c1", left_item: "Red", right_item: "Màu đỏ" },
              { id: "c2", left_item: "Blue", right_item: "Màu xanh dương" },
              { id: "c3", left_item: "Yellow", right_item: "Màu vàng" },
              { id: "c4", left_item: "Green", right_item: "Màu xanh lá" },
            ],
          },
          hint: "Xem lại hình 4 chấm tròn màu ở phần Lý thuyết.",
          explanation: "Red (đỏ), Blue (xanh dương), Yellow (vàng), Green (xanh lá).",
          gameCompatible: true,
        },
        {
          questionType: "single_choice",
          difficulty: "easy",
          promptText: "Quả chuối chín có màu gì trong Tiếng Anh?",
          payload: {
            options: [
              { id: "a", text: "Blue" },
              { id: "b", text: "Yellow" },
              { id: "c", text: "Red" },
              { id: "d", text: "Green" },
            ],
            correct_option_id: "b",
          },
          hint: "Quả chuối chín màu vàng!",
          explanation: "Màu vàng trong Tiếng Anh là Yellow.",
          gameCompatible: true,
        },
        {
          questionType: "ordering",
          difficulty: "medium",
          promptText: "Sắp xếp các từ thành câu đúng:",
          payload: {
            items: [
              { id: "w1", text: "It" },
              { id: "w2", text: "is" },
              { id: "w3", text: "green." },
            ],
          },
          hint: "Bắt đầu bằng từ 'It'.",
          explanation: "Câu hoàn chỉnh: It is green.",
          gameCompatible: true,
        },
      ],
    },

    // =========================================================================
    // LỚP 2 — TOÁN, TIẾNG VIỆT, TIẾNG ANH
    // =========================================================================
    {
      subjectId: pMathId,
      grade: 2,
      bookCode: "cd",
      chapterTitle: "Chương 2: Phép cộng, phép trừ (có nhớ) trong phạm vi 100",
      chapterDesc: "Đặt tính rồi tính các phép cộng có nhớ và giải toán nhiều hơn/ít hơn.",
      orderIndex: 1,
      title: "Bài 1: Phép cộng có nhớ trong phạm vi 100",
      slug: "lop-2-toan-phep-cong-co-nho-100",
      summary: "Thành thạo đặt tính theo cột dọc và nhớ 1 sang hàng chục.",
      gameTemplate: "obstacle_run",
      gameTitle: "Chú ếch vượt suối — Cộng có nhớ Lớp 2",
      theory: {
        objectives: [
          "Biết đặt tính thẳng hàng đơn vị và hàng chục.",
          "Thực hiện phép cộng có nhớ trong phạm vi 100 chính xác.",
        ],
        conceptTitle: "Cách đặt tính phép cộng $28 + 15$",
        conceptHtml:
          "<p>Viết số $28$ ở trên, số $15$ ở dưới sao cho chữ số hàng đơn vị thẳng cột hàng đơn vị, hàng chục thẳng cột hàng chục.</p><ul><li><strong>Hàng đơn vị:</strong> $8 + 5 = 13$, viết <strong>3</strong>, nhớ <strong>1</strong>.</li><li><strong>Hàng chục:</strong> $2 + 1 = 3$, thêm $1$ bằng <strong>4</strong>, viết <strong>4</strong>.</li></ul>",
        ruleTitle: "Quy tắc vàng khi cộng có nhớ",
        ruleLabel: "Cộng từ phải sang trái",
        ruleFormula: "28 + 15 = 43",
        ruleHtml:
          "<p>Luôn cộng hàng đơn vị trước. Nếu tổng từ 10 trở lên thì viết chữ số hàng đơn vị và <strong>nhớ 1</strong> sang hàng chục.</p>",
        exampleTitle: "Ví dụ có lời văn",
        exampleProblem: "Lớp 2A có 19 bạn nữ và 16 bạn nam. Hỏi lớp 2A có tất cả bao nhiêu học sinh?",
        exampleSteps:
          "Số học sinh của lớp 2A là:\n19 + 16 = 35 (học sinh).",
        exampleResult: "Đáp số: 35 học sinh.",
        summaryItems: [
          "Đặt tính thẳng cột: đơn vị thẳng đơn vị, chục thẳng chục.",
          "Đừng quên cộng thêm 1 đã nhớ vào hàng chục nhé!",
        ],
      },
      exercises: [
        {
          questionType: "single_choice",
          difficulty: "easy",
          promptText: "Kết quả của phép tính $37 + 25$ là bao nhiêu?",
          payload: {
            options: [
              { id: "a", text: "52" },
              { id: "b", text: "62" },
              { id: "c", text: "61" },
              { id: "d", text: "53" },
            ],
            correct_option_id: "b",
          },
          hint: "7 + 5 = 12 viết 2 nhớ 1; 3 + 2 + 1 = 6.",
          explanation: "Ta có $37 + 25 = 62$.",
          gameCompatible: true,
        },
        {
          questionType: "fill_in_blank",
          difficulty: "medium",
          promptText: "Điền số thích hợp vào chỗ trống:",
          payload: {
            template_text: "48 + 17 = {{blank_1}}",
            answers: [{ blank_id: "blank_1", accepted_values: ["65"] }],
          },
          hint: "8 + 7 = 15 viết 5 nhớ 1.",
          explanation: "$48 + 17 = 65$.",
          gameCompatible: true,
        },
        {
          questionType: "ordering",
          difficulty: "medium",
          promptText: "Xếp các phép tính theo thứ tự kết quả TĂNG DẦN:",
          payload: {
            items: [
              { id: "o1", text: "19 + 12" },
              { id: "o2", text: "26 + 18" },
              { id: "o3", text: "35 + 29" },
            ],
          },
          hint: "19+12=31; 26+18=44; 35+29=64.",
          explanation: "31 < 44 < 64.",
          gameCompatible: true,
        },
      ],
    },
    {
      subjectId: pVietId,
      grade: 2,
      bookCode: "kntt",
      chapterTitle: "Chủ đề 2: Đi học vui sao",
      chapterDesc: "Mở rộng vốn từ về trường học và mẫu câu Ai là gì? / Ai làm gì?",
      orderIndex: 1,
      title: "Bài 1: Câu nêu hoạt động & Từ chỉ đồ dùng học tập",
      slug: "lop-2-tieng-viet-cau-neu-hoat-dong",
      summary: "Nhận biết từ chỉ đồ dùng học tập và đặt đúng câu nêu hoạt động ở trường.",
      gameTemplate: "train_sort",
      gameTitle: "Xếp toa tàu — Ghép câu Tiếng Việt Lớp 2",
      theory: {
        objectives: [
          "Kể đúng tên các đồ dùng học tập quen thuộc.",
          "Đặt được câu nêu hoạt động theo mẫu Ai làm gì?",
        ],
        conceptTitle: "Thế nào là Câu nêu hoạt động?",
        conceptHtml:
          "<p>Câu nêu hoạt động kể về việc làm của người hoặc con vật, gồm hai bộ phận:</p><ul><li><strong>Ai (Con gì):</strong> Bạn Lan, Cô giáo, Chú gà trống...</li><li><strong>Làm gì:</strong> đang đọc sách, giảng bài, gáy vang...</li></ul>",
        ruleTitle: "Cách kiểm tra câu nêu hoạt động",
        ruleLabel: "Đặt câu hỏi Làm gì?",
        ruleHtml:
          "<p>Nếu phần sau của câu trả lời cho câu hỏi <strong>\"làm gì?\"</strong> thì đó chính là câu nêu hoạt động.</p>",
        exampleTitle: "Ví dụ mẫu",
        exampleProblem: "Xác định bộ phận trả lời cho câu hỏi 'làm gì?' trong câu: \"Bạn Nam đang lau bảng.\"",
        exampleSteps: "Bạn Nam (Ai?) — đang lau bảng (làm gì?).",
        exampleResult: "Bộ phận chỉ hoạt động là: đang lau bảng.",
        summaryItems: [
          "Đồ dùng học tập: thước kẻ, tẩy, hộp bút, cặp sách.",
          "Câu nêu hoạt động luôn có từ chỉ việc làm.",
        ],
      },
      exercises: [
        {
          questionType: "single_choice",
          difficulty: "easy",
          promptText: "Câu nào dưới đây là câu nêu hoạt động?",
          payload: {
            options: [
              { id: "a", text: "Quyển vở rất mới." },
              { id: "b", text: "Bạn Hà đang viết chính tả." },
              { id: "c", text: "Chiếc bút mực màu xanh." },
              { id: "d", text: "Sân trường rộng thênh thang." },
            ],
            correct_option_id: "b",
          },
          hint: "Tìm câu nói về việc đang làm của bạn Hà.",
          explanation: "'Bạn Hà đang viết chính tả.' nêu hoạt động viết chính tả.",
          gameCompatible: true,
        },
        {
          questionType: "ordering",
          difficulty: "medium",
          promptText: "Sắp xếp các từ thành câu nêu hoạt động hoàn chỉnh:",
          payload: {
            items: [
              { id: "t1", text: "Cô giáo" },
              { id: "t2", text: "đang hướng dẫn" },
              { id: "t3", text: "chúng em" },
              { id: "t4", text: "làm bài tập." },
            ],
          },
          hint: "Bắt đầu bằng 'Cô giáo'.",
          explanation: "Cô giáo đang hướng dẫn chúng em làm bài tập.",
          gameCompatible: true,
        },
        {
          questionType: "matching",
          difficulty: "easy",
          promptText: "Ghép đồ dùng với công dụng của nó:",
          payload: {
            pairs: [
              { id: "d1", left_item: "Thước kẻ", right_item: "Dùng để kẻ đường thẳng" },
              { id: "d2", left_item: "Cục tẩy", right_item: "Dùng để xóa nét bút chì" },
              { id: "d3", left_item: "Bút mực", right_item: "Dùng để viết bài vào vở" },
            ],
          },
          hint: "Liên hệ công dụng hằng ngày của từng món đồ.",
          explanation: "Thước kẻ (kẻ), Cục tẩy (xóa chì), Bút mực (viết bài).",
          gameCompatible: true,
        },
      ],
    },
    {
      subjectId: pEngId,
      grade: 2,
      bookCode: "ctst",
      chapterTitle: "Unit 2: My Classroom",
      chapterDesc: "Từ vựng lớp học và hỏi đồ vật quanh em.",
      orderIndex: 1,
      title: "Lesson 1: School Things (Đồ dùng lớp học)",
      slug: "lop-2-tieng-anh-school-things",
      summary: "Học từ vựng book, pen, ruler, bag và câu hỏi What's this?",
      gameTemplate: "flip_match",
      gameTitle: "Lật thẻ Đồ dùng lớp học",
      theory: {
        objectives: [
          "Nhớ nghĩa và cách viết: book, pen, ruler, bag.",
          "Hỏi và đáp: What's this? — It's a book.",
        ],
        conceptTitle: "4 từ vựng lớp học quen thuộc",
        conceptHtml:
          "<ul><li><strong>Book</strong>: Quyển sách</li><li><strong>Pen</strong>: Cây bút mực</li><li><strong>Ruler</strong>: Cây thước kẻ</li><li><strong>Bag</strong>: Cái cặp sách</li></ul>",
        ruleTitle: "Mẫu câu hỏi đồ vật ở gần",
        ruleLabel: "What's this?",
        ruleHtml:
          "<p><strong>Hỏi:</strong> What's this? <em>(Đây là cái gì?)</em><br/><strong>Trả lời:</strong> It's a + tên đồ vật (VD: <em>It's a ruler.</em>)</p>",
        exampleTitle: "Ví dụ hội thoại",
        exampleProblem: "Bạn chỉ vào cây thước kẻ trên bàn và hỏi bạn mình.",
        exampleSteps: "Thước kẻ là 'ruler'. Trả lời đầy đủ với 'It's a ...'",
        exampleResult: "What's this? — It's a ruler.",
        summaryItems: [
          "Book = Sách, Pen = Bút, Ruler = Thước, Bag = Cặp.",
        ],
      },
      exercises: [
        {
          questionType: "matching",
          difficulty: "easy",
          promptText: "Ghép từ Tiếng Anh với nghĩa Tiếng Việt:",
          payload: {
            pairs: [
              { id: "s1", left_item: "Book", right_item: "Quyển sách" },
              { id: "s2", left_item: "Pen", right_item: "Bút mực" },
              { id: "s3", left_item: "Ruler", right_item: "Thước kẻ" },
              { id: "s4", left_item: "Bag", right_item: "Cặp sách" },
            ],
          },
          hint: "Nhớ lại 4 từ vựng mới học.",
          explanation: "Book (sách), Pen (bút), Ruler (thước), Bag (cặp).",
          gameCompatible: true,
        },
        {
          questionType: "fill_in_blank",
          difficulty: "medium",
          promptText: "Hoàn thành câu trả lời:",
          payload: {
            template_text: "What's this? — It's {{blank_1}} book.",
            answers: [{ blank_id: "blank_1", accepted_values: ["a"] }],
          },
          hint: "Trước danh từ số ít bắt đầu bằng phụ âm dùng mạo từ 'a'.",
          explanation: "Câu đúng là: It's a book.",
          gameCompatible: true,
        },
      ],
    },

    // =========================================================================
    // LỚP 3 — BỔ SUNG THÊM BÀI MẪU (CTST / CD)
    // =========================================================================
    {
      subjectId: pMathId,
      grade: 3,
      bookCode: "ctst",
      chapterTitle: "Chương 3: Hình học trực quan",
      chapterDesc: "Nhận dạng và tính chu vi hình chữ nhật, hình vuông.",
      orderIndex: 1,
      title: "Bài 1: Chu vi hình chữ nhật và hình vuông",
      slug: "lop-3-toan-chu-vi-hcn-hv",
      summary: "Nắm chắc công thức tính chu vi hình chữ nhật, hình vuông và vận dụng thực tế.",
      gameTemplate: "obstacle_run",
      gameTitle: "Chú ếch vượt suối — Chu vi Lớp 3",
      theory: {
        objectives: [
          "Nhớ quy tắc tính chu vi hình chữ nhật khi biết chiều dài và chiều rộng.",
          "Nhớ quy tắc tính chu vi hình vuông khi biết độ dài một cạnh.",
        ],
        conceptTitle: "Chu vi của một hình là gì?",
        conceptHtml:
          "<p>Chu vi của một hình tứ giác là <strong>tổng độ dài của 4 cạnh</strong> hình đó. Với hình chữ nhật và hình vuông, các cạnh có tính chất đặc biệt giúp ta tính nhanh hơn!</p>",
        ruleTitle: "Hai công thức cần thuộc",
        ruleLabel: "Công thức Chu vi",
        ruleFormula: "P_{\\text{HCN}} = (a + b) \\times 2 \\quad|\\quad P_{\\text{HV}} = a \\times 4",
        ruleHtml:
          "<ul><li><strong>Chu vi hình chữ nhật</strong> = (Chiều dài + Chiều rộng) × 2 (cùng đơn vị đo).</li><li><strong>Chu vi hình vuông</strong> = Độ dài 1 cạnh × 4.</li></ul>",
        exampleTitle: "Ví dụ mẫu",
        exampleProblem: "Tính chu vi một sân bóng hình chữ nhật có chiều dài 12 m và chiều rộng 8 m.",
        exampleSteps:
          "Áp dụng công thức: Chu vi = (12 + 8) × 2 = 20 × 2 = 40 (m).",
        exampleResult: "Đáp số: 40 m.",
        summaryItems: [
          "Kiểm tra hai cạnh đã cùng đơn vị đo chưa trước khi tính!",
          "Hình chữ nhật: (dài + rộng) × 2. Hình vuông: cạnh × 4.",
        ],
      },
      exercises: [
        {
          questionType: "single_choice",
          difficulty: "easy",
          promptText: "Chu vi hình vuông có cạnh $7\\text{ cm}$ là bao nhiêu?",
          payload: {
            options: [
              { id: "a", text: "14 cm" },
              { id: "b", text: "28 cm" },
              { id: "c", text: "49 cm" },
              { id: "d", text: "21 cm" },
            ],
            correct_option_id: "b",
          },
          hint: "Lấy độ dài 1 cạnh nhân 4.",
          explanation: "Chu vi hình vuông là $7 \\times 4 = 28\\text{ cm}$.",
          gameCompatible: true,
        },
        {
          questionType: "fill_in_blank",
          difficulty: "medium",
          promptText: "Tính chu vi hình chữ nhật có chiều dài $10\\text{ cm}$, chiều rộng $5\\text{ cm}$:",
          payload: {
            template_text: "Chu vi hình chữ nhật là {{blank_1}} cm.",
            answers: [{ blank_id: "blank_1", accepted_values: ["30"] }],
          },
          hint: "Lấy (10 + 5) rồi nhân với 2.",
          explanation: "$(10 + 5) \\times 2 = 15 \\times 2 = 30\\text{ cm}$.",
          gameCompatible: true,
        },
        {
          questionType: "multiple_choice",
          difficulty: "hard",
          promptText: "Chọn TẤT CẢ các hình có chu vi bằng $24\\text{ cm}$:",
          payload: {
            options: [
              { id: "a", text: "Hình vuông cạnh $6\\text{ cm}$" },
              { id: "b", text: "Hình chữ nhật dài $8\\text{ cm}$, rộng $4\\text{ cm}$" },
              { id: "c", text: "Hình vuông cạnh $8\\text{ cm}$" },
              { id: "d", text: "Hình chữ nhật dài $7\\text{ cm}$, rộng $5\\text{ cm}$" },
            ],
            correct_option_ids: ["a", "b", "d"],
          },
          hint: "Tính chu vi từng hình rồi so sánh với 24 cm.",
          explanation: "A: 6×4=24; B: (8+4)×2=24; D: (7+5)×2=24. Còn C: 8×4=32.",
          gameCompatible: false,
        },
      ],
    },

    // =========================================================================
    // LỚP 4 — TOÁN, TIẾNG VIỆT, TIẾNG ANH
    // =========================================================================
    {
      subjectId: pMathId,
      grade: 4,
      bookCode: "kntt",
      chapterTitle: "Chương 8: Phân số và Các phép tính với phân số",
      chapterDesc: "Khái niệm phân số, rút gọn và cộng hai phân số cùng mẫu.",
      orderIndex: 1,
      title: "Bài 1: Khái niệm Phân số & Cộng phân số cùng mẫu",
      slug: "lop-4-toan-phan-so-va-phep-cong",
      summary: "Hiểu tử số, mẫu số và quy tắc cộng hai phân số có cùng mẫu số.",
      gameTemplate: "flip_match",
      gameTitle: "Lật thẻ Phân số bằng nhau",
      theory: {
        objectives: [
          "Đọc, viết được phân số chỉ phần đã tô màu của một hình.",
          "Cộng thành thạo hai phân số có cùng mẫu số.",
        ],
        conceptTitle: "Tử số và Mẫu số là gì?",
        conceptHtml:
          "<p>Khi chia một chiếc bánh thành <strong>4 phần bằng nhau</strong> và lấy <strong>3 phần</strong>, ta có phân số $\\frac{3}{4}$.</p><ul><li>Số viết trên dấu gạch ngang gọi là <strong>tử số</strong> (số phần lấy).</li><li>Số viết dưới dấu gạch ngang gọi là <strong>mẫu số</strong> (tổng số phần bằng nhau, luôn khác 0).</li></ul>",
        conceptImage: "/media/math-fraction-pizza.svg",
        conceptCaption: "Hình tròn chia 4 phần: 1/4 và 3/4",
        ruleTitle: "Cộng hai phân số cùng mẫu",
        ruleLabel: "Quy tắc cộng phân số",
        ruleFormula: "\\frac{a}{m} + \\frac{b}{m} = \\frac{a + b}{m}",
        ruleHtml:
          "<p>Muốn cộng hai phân số có cùng mẫu số, ta <strong>cộng hai tử số với nhau</strong> và <strong>giữ nguyên mẫu số</strong>.</p>",
        exampleTitle: "Ví dụ mẫu",
        exampleProblem: "Tính $\\frac{2}{7} + \\frac{3}{7}$.",
        exampleSteps: "Giữ nguyên mẫu số là 7, cộng hai tử số: $2 + 3 = 5$.",
        exampleResult: "Kết quả: $\\frac{5}{7}$.",
        summaryItems: [
          "Mẫu số luôn khác 0.",
          "Cùng mẫu: cộng tử, giữ nguyên mẫu!",
        ],
      },
      exercises: [
        {
          questionType: "single_choice",
          difficulty: "easy",
          promptText: "Kết quả của $\\frac{3}{8} + \\frac{2}{8}$ là:",
          payload: {
            options: [
              { id: "a", text: "$\\frac{5}{16}$" },
              { id: "b", text: "$\\frac{5}{8}$" },
              { id: "c", text: "$\\frac{1}{8}$" },
              { id: "d", text: "$\\frac{6}{8}$" },
            ],
            correct_option_id: "b",
          },
          hint: "Cộng hai tử số 3 + 2 và giữ nguyên mẫu số 8.",
          explanation: "$\\frac{3}{8} + \\frac{2}{8} = \\frac{3+2}{8} = \\frac{5}{8}$.",
          gameCompatible: true,
        },
        {
          questionType: "matching",
          difficulty: "medium",
          promptText: "Ghép phép cộng với phân số kết quả tương ứng:",
          payload: {
            pairs: [
              { id: "f1", left_item: "$\\frac{1}{5} + \\frac{2}{5}$", right_item: "$\\frac{3}{5}$" },
              { id: "f2", left_item: "$\\frac{4}{9} + \\frac{3}{9}$", right_item: "$\\frac{7}{9}$" },
              { id: "f3", left_item: "$\\frac{2}{6} + \\frac{3}{6}$", right_item: "$\\frac{5}{6}$" },
            ],
          },
          hint: "Chỉ cộng hai số ở trên (tử số).",
          explanation: "1/5+2/5=3/5; 4/9+3/9=7/9; 2/6+3/6=5/6.",
          gameCompatible: true,
        },
        {
          questionType: "fill_in_blank",
          difficulty: "medium",
          promptText: "Điền tử số thích hợp vào chỗ trống:",
          payload: {
            template_text: "$\\frac{4}{11} + \\frac{5}{11} = \\frac{?}{11}$ với ? = {{blank_1}}",
            answers: [{ blank_id: "blank_1", accepted_values: ["9"] }],
          },
          hint: "4 + 5 = ?",
          explanation: "$4 + 5 = 9$, kết quả là $\\frac{9}{11}$.",
          gameCompatible: true,
        },
      ],
    },
    {
      subjectId: pVietId,
      grade: 4,
      bookCode: "kntt",
      chapterTitle: "Chủ điểm: Sống để yêu thương",
      chapterDesc: "Luyện từ và câu: Tính từ và Biện pháp tu từ nhân hóa.",
      orderIndex: 1,
      title: "Bài 1: Biện pháp Nhân hóa trong thơ văn",
      slug: "lop-4-tieng-viet-nhan-hoa",
      summary: "Nhận biết 3 cách nhân hóa quen thuộc giúp câu văn, đoạn thơ sinh động và giàu cảm xúc.",
      gameTemplate: "obstacle_run",
      gameTitle: "Chú ếch vượt suối — Tìm câu Nhân hóa",
      theory: {
        objectives: [
          "Hiểu được khái niệm biện pháp tu từ nhân hóa.",
          "Phân biệt 3 cách nhân hóa: gọi như người, tả hoạt động/tính cách người, trò chuyện như với người.",
        ],
        conceptTitle: "Nhân hóa là gì?",
        conceptHtml:
          "<p><strong>Nhân hóa</strong> là cách gọi hoặc tả con vật, cây cối, đồ vật bằng những từ ngữ vốn dùng để gọi hoặc tả <strong>con người</strong>, làm cho thế giới loài vật, đồ vật trở nên gần gũi và sống động.</p>",
        ruleTitle: "3 cách nhân hóa thường gặp",
        ruleLabel: "Ghi nhớ",
        ruleHtml:
          "<ol><li>Gọi sự vật bằng từ gọi người: <em>anh Dế Mèn, bác Gấu, chị Ong</em>.</li><li>Tả sự vật bằng từ chỉ hoạt động, tính nết của người: <em>mây dạo chơi, mặt trời thức dậy</em>.</li><li>Trò chuyện, xưng hô với sự vật như với người: <em>Trâu ơi ta bảo trâu này...</em></li></ol>",
        exampleTitle: "Ví dụ mẫu",
        exampleProblem: "Chỉ ra phép nhân hóa trong câu thơ: \"Ông trời mặc áo giáp đen, ra trận.\"",
        exampleSteps:
          "- Gọi 'trời' là 'Ông'.\n- Tả bầu trời có hoạt động của người: 'mặc áo giáp đen', 'ra trận'.",
        exampleResult: "Câu thơ sử dụng cả cách gọi và cách tả như con người.",
        summaryItems: [
          "Nhân hóa giúp bài văn miêu tả sinh động và giàu tình cảm hơn.",
        ],
      },
      exercises: [
        {
          questionType: "single_choice",
          difficulty: "easy",
          promptText: "Câu nào dưới đây có sử dụng biện pháp nhân hóa?",
          payload: {
            options: [
              { id: "a", text: "Cây phượng nở hoa đỏ rực vào mùa hè." },
              { id: "b", text: "Chị Gió khẽ hát ru những tán lá xanh." },
              { id: "c", text: "Dòng sông chảy ra biển lớn." },
              { id: "d", text: "Em đi học lúc 7 giờ sáng." },
            ],
            correct_option_id: "b",
          },
          hint: "Tìm câu gọi sự vật như người (Chị...) hoặc tả việc làm của người (hát ru).",
          explanation: "B gọi gió là 'Chị Gió' và tả gió biết 'hát ru'.",
          gameCompatible: true,
        },
        {
          questionType: "matching",
          difficulty: "medium",
          promptText: "Ghép câu văn với cách nhân hóa tương ứng:",
          payload: {
            pairs: [
              { id: "n1", left_item: "Bác Kim Giờ nhích từng bước thận trọng", right_item: "Gọi & tả như người" },
              { id: "n2", left_item: "Trâu ơi, ta bảo trâu này!", right_item: "Trò chuyện như với người" },
              { id: "n3", left_item: "Hoa cúc mỉm cười đón nắng mai", right_item: "Dùng từ chỉ hoạt động người" },
            ],
          },
          hint: "Chú ý từ xưng hô 'Bác', 'ơi' và hành động 'mỉm cười'.",
          explanation: "Mỗi ví dụ đại diện cho một cách nhân hóa.",
          gameCompatible: true,
        },
      ],
    },
    {
      subjectId: pEngId,
      grade: 4,
      bookCode: "kntt",
      chapterTitle: "Unit 13: Appearance & Daily Routines",
      chapterDesc: "Hỏi và nói về các hoạt động hằng ngày và giờ giấc.",
      orderIndex: 1,
      title: "Lesson 1: Daily Activities (Hoạt động hằng ngày)",
      slug: "lop-4-tieng-anh-daily-activities",
      summary: "Học cụm từ get up, go to school, do homework, go to bed và mẫu câu hỏi giờ.",
      gameTemplate: "train_sort",
      gameTitle: "Xếp toa tàu — Nhật ký một ngày của em",
      theory: {
        objectives: [
          "Nhớ và dùng đúng 4 cụm động từ: get up, have breakfast, go to school, go to bed.",
          "Hỏi và trả lời thời gian làm việc gì đó: What time do you...?",
        ],
        conceptTitle: "Từ vựng Hoạt động trong ngày",
        conceptHtml:
          "<ul><li><strong>Get up</strong>: Thức dậy</li><li><strong>Have breakfast</strong>: Ăn sáng</li><li><strong>Go to school</strong>: Đi học</li><li><strong>Go to bed</strong>: Đi ngủ</li></ul>",
        ruleTitle: "Hỏi và đáp về giờ làm hoạt động",
        ruleLabel: "Structure",
        ruleHtml:
          "<p><strong>Hỏi:</strong> What time do you get up?<br/><strong>Đáp:</strong> I get up <strong>at six o'clock</strong>.</p>",
        exampleTitle: "Ví dụ mẫu",
        exampleProblem: "Nói: 'Mình đi học lúc 7 giờ.' bằng Tiếng Anh.",
        exampleSteps: "Dùng 'I go to school at ...'",
        exampleResult: "I go to school at seven o'clock.",
        summaryItems: [
          "Trước giờ luôn dùng giới từ 'at' (at 6 o'clock).",
        ],
      },
      exercises: [
        {
          questionType: "ordering",
          difficulty: "easy",
          promptText: "Sắp xếp các hoạt động theo đúng thứ tự thời gian từ SÁNG đến TỐI:",
          payload: {
            items: [
              { id: "d1", text: "Get up (Thức dậy)" },
              { id: "d2", text: "Have breakfast (Ăn sáng)" },
              { id: "d3", text: "Go to school (Đi học)" },
              { id: "d4", text: "Go to bed (Đi ngủ)" },
            ],
          },
          hint: "Bắt đầu ngày mới bằng việc thức dậy (Get up).",
          explanation: "Thứ tự hợp lý trong ngày: Get up → Have breakfast → Go to school → Go to bed.",
          gameCompatible: true,
        },
        {
          questionType: "single_choice",
          difficulty: "easy",
          promptText: "Điền giới từ đúng: \"I go to bed ___ nine o'clock.\"",
          payload: {
            options: [
              { id: "a", text: "in" },
              { id: "b", text: "on" },
              { id: "c", text: "at" },
              { id: "d", text: "to" },
            ],
            correct_option_id: "c",
          },
          hint: "Trước giờ giấc ta dùng giới từ nào?",
          explanation: "Luôn dùng 'at' trước giờ (at nine o'clock).",
          gameCompatible: true,
        },
      ],
    },

    // =========================================================================
    // LỚP 5 — TOÁN, TIẾNG VIỆT, TIẾNG ANH
    // =========================================================================
    {
      subjectId: pMathId,
      grade: 5,
      bookCode: "kntt",
      chapterTitle: "Chương 3: Số thập phân & Tỉ số phần trăm",
      chapterDesc: "Làm quen số thập phân, đổi sang tỉ số phần trăm và giải toán thực tế.",
      orderIndex: 1,
      title: "Bài 1: Số thập phân & Tỉ số phần trăm",
      slug: "lop-5-toan-so-thap-phan-phan-tram",
      summary: "Đọc viết số thập phân, so sánh số thập phân và chuyển đổi với tỉ số phần trăm (%).",
      gameTemplate: "train_sort",
      gameTitle: "Xếp toa tàu — Số thập phân từ bé đến lớn",
      theory: {
        objectives: [
          "Nhận biết phần nguyên và phần thập phân của số thập phân.",
          "Biết viết số thập phân dưới dạng tỉ số phần trăm (%) và ngược lại.",
        ],
        conceptTitle: "Cấu tạo Số thập phân",
        conceptHtml:
          "<p>Số thập phân gồm hai phần cách nhau bởi dấu phẩy: ví dụ <strong>$12,45$</strong>.</p><ul><li>Phần bên trái dấu phẩy là <strong>phần nguyên</strong> ($12$).</li><li>Phần bên phải dấu phẩy là <strong>phần thập phân</strong> ($45$, gồm hàng phần mười là $4$, hàng phần trăm là $5$).</li></ul>",
        ruleTitle: "Đổi sang Tỉ số phần trăm (%)",
        ruleLabel: "Công thức chuyển đổi",
        ruleFormula: "0,25 = \\frac{25}{100} = 25\\%",
        ruleHtml:
          "<p>Muốn viết một số thập phân dưới dạng tỉ số phần trăm, ta nhân số đó với $100$ rồi viết thêm kí hiệu $\\%$ vào bên phải.</p>",
        exampleTitle: "Ví dụ mẫu",
        exampleProblem: "Một lớp có 40 học sinh, trong đó có 10 bạn đạt giải Toán. Tìm tỉ số phần trăm của số bạn đạt giải so với cả lớp.",
        exampleSteps:
          "Bước 1: Tìm thương $10 : 40 = 0,25$.\nBước 2: Nhân nhẩm với 100 và viết kí hiệu %: $0,25 = 25\\%$.",
        exampleResult: "Đáp số: 25%.",
        summaryItems: [
          "So sánh phần nguyên trước; nếu phần nguyên bằng nhau thì so sánh từ hàng phần mười.",
          "0,5 = 50%; 0,25 = 25%; 0,75 = 75%.",
        ],
      },
      exercises: [
        {
          questionType: "ordering",
          difficulty: "medium",
          promptText: "Sắp xếp các số thập phân sau theo thứ tự TỪ BÉ ĐẾN LỚN:",
          payload: {
            items: [
              { id: "s1", text: "3,09" },
              { id: "s2", text: "3,45" },
              { id: "s3", text: "3,5" },
              { id: "s4", text: "4,1" },
            ],
          },
          hint: "So sánh phần nguyên trước, rồi đến chữ số hàng phần mười (chú ý 3,5 = 3,50).",
          explanation: "3,09 < 3,45 < 3,50 < 4,1.",
          gameCompatible: true,
        },
        {
          questionType: "single_choice",
          difficulty: "easy",
          promptText: "Số thập phân $0,75$ viết dưới dạng tỉ số phần trăm là:",
          payload: {
            options: [
              { id: "a", text: "7,5%" },
              { id: "b", text: "75%" },
              { id: "c", text: "0,75%" },
              { id: "d", text: "750%" },
            ],
            correct_option_id: "b",
          },
          hint: "Lấy 0,75 × 100 rồi thêm kí hiệu %.",
          explanation: "$0,75 \\times 100 = 75$, vậy là $75\\%$.",
          gameCompatible: true,
        },
        {
          questionType: "fill_in_blank",
          difficulty: "hard",
          promptText: "Tính $20\\%$ của $150$:",
          payload: {
            template_text: "$20\\%$ của $150$ bằng {{blank_1}}.",
            answers: [{ blank_id: "blank_1", accepted_values: ["30"] }],
          },
          hint: "Lấy 150 × 20 : 100.",
          explanation: "$150 \\times 20 : 100 = 30$.",
          gameCompatible: true,
        },
      ],
    },
    {
      subjectId: pVietId,
      grade: 5,
      bookCode: "cd",
      chapterTitle: "Chủ điểm: Vì cuộc sống thanh bình",
      chapterDesc: "Luyện từ và câu: Câu ghép và cách nối các vế câu ghép.",
      orderIndex: 1,
      title: "Bài 1: Câu ghép và Cặp quan hệ từ",
      slug: "lop-5-tieng-viet-cau-ghep",
      summary: "Phân biệt câu đơn và câu ghép, nối các vế câu ghép bằng quan hệ từ phù hợp.",
      gameTemplate: "flip_match",
      gameTitle: "Lật thẻ Cặp quan hệ từ Lớp 5",
      theory: {
        objectives: [
          "Nhận biết được câu ghép (có từ hai cụm Chủ ngữ - Vị ngữ không bao chứa nhau trở lên).",
          "Sử dụng đúng các cặp quan hệ từ: Vì... nên..., Tuy... nhưng..., Nếu... thì...",
        ],
        conceptTitle: "Thế nào là Câu ghép?",
        conceptHtml:
          "<p><strong>Câu ghép</strong> là câu do nhiều <strong>vế câu</strong> ghép lại. Mỗi vế câu ghép thường có cấu tạo giống một câu đơn (có đủ Chủ ngữ - Vị ngữ) và thể hiện một ý có quan hệ chặt chẽ với ý của những vế câu khác.</p>",
        ruleTitle: "Các cặp quan hệ từ biểu thị ý nghĩa",
        ruleLabel: "Ghi nhớ cặp quan hệ từ",
        ruleHtml:
          "<ul><li><strong>Nguyên nhân – Kết quả:</strong> <em>Vì ... nên ... / Do ... nên ...</em></li><li><strong>Điều kiện – Kết quả:</strong> <em>Nếu ... thì ... / Hễ ... thì ...</em></li><li><strong>Tương phản:</strong> <em>Tuy ... nhưng ... / Mặc dù ... nhưng ...</em></li></ul>",
        exampleTitle: "Ví dụ phân tích câu ghép",
        exampleProblem: "Tách các vế trong câu: \"Tuy trời mưa to nhưng Nam vẫn đi học đúng giờ.\"",
        exampleSteps:
          "- Vế 1: trời (CN) / mưa to (VN)\n- Vế 2: Nam (CN) / vẫn đi học đúng giờ (VN)\n- Nối bằng cặp quan hệ từ tương phản: Tuy ... nhưng ...",
        exampleResult: "Câu có 2 vế câu ghép có quan hệ tương phản.",
        summaryItems: [
          "Câu ghép phải có ít nhất 2 cụm Chủ ngữ – Vị ngữ độc lập.",
          "Chọn đúng cặp quan hệ từ theo ý nghĩa của câu.",
        ],
      },
      exercises: [
        {
          questionType: "matching",
          difficulty: "easy",
          promptText: "Ghép cặp quan hệ từ với ý nghĩa biểu thị đúng:",
          payload: {
            pairs: [
              { id: "q1", left_item: "Vì ... nên ...", right_item: "Nguyên nhân – Kết quả" },
              { id: "q2", left_item: "Nếu ... thì ...", right_item: "Điều kiện – Kết quả" },
              { id: "q3", left_item: "Tuy ... nhưng ...", right_item: "Tương phản" },
            ],
          },
          hint: "Nhớ lại bảng phân loại cặp quan hệ từ.",
          explanation: "Vì...nên (Nguyên nhân), Nếu...thì (Điều kiện), Tuy...nhưng (Tương phản).",
          gameCompatible: true,
        },
        {
          questionType: "fill_in_blank",
          difficulty: "medium",
          promptText: "Điền cặp quan hệ từ thích hợp để tạo câu ghép chỉ nguyên nhân - kết quả:",
          payload: {
            template_text: "{{blank_1}} bạn Minh chăm chỉ luyện tập {{blank_2}} bạn giải toán rất nhanh.",
            answers: [
              { blank_id: "blank_1", accepted_values: ["Vì", "Do", "Nhờ"] },
              { blank_id: "blank_2", accepted_values: ["nên"] },
            ],
          },
          hint: "Cặp từ thường dùng: Vì ... nên ...",
          explanation: "Câu hoàn chỉnh: Vì bạn Minh chăm chỉ luyện tập nên bạn giải toán rất nhanh.",
          gameCompatible: true,
        },
      ],
    },
    {
      subjectId: pEngId,
      grade: 5,
      bookCode: "kntt",
      chapterTitle: "Unit 18: Means of Transport & Future Plans",
      chapterDesc: "Nói về kế hoạch tương lai và phương tiện giao thông.",
      orderIndex: 1,
      title: "Lesson 1: Future Plans with 'be going to'",
      slug: "lop-5-tieng-anh-future-plans",
      summary: "Học cấu trúc hỏi và trả lời dự định cuối tuần hoặc kì nghỉ hè: Where are you going to visit?",
      gameTemplate: "obstacle_run",
      gameTitle: "Chú ếch vượt suối — English Grade 5",
      theory: {
        objectives: [
          "Sử dụng đúng cấu trúc 'be going to + V' để nói về dự định sắp tới.",
          "Nhớ tên một số địa danh và phương tiện: Ha Long Bay, Hoi An, by plane, by train.",
        ],
        conceptTitle: "Cấu trúc 'be going to'",
        conceptHtml:
          "<p>Khi muốn nói về một <strong>dự định đã lên kế hoạch</strong> trong tương lai gần, ta dùng: <strong>S + am / is / are + going to + Động từ nguyên mẫu</strong>.</p>",
        ruleTitle: "Mẫu câu hỏi và trả lời kế hoạch",
        ruleLabel: "Sentence Pattern",
        ruleHtml:
          "<p><strong>Hỏi:</strong> What are you going to do this summer?<br/><strong>Đáp:</strong> I'm going to visit Ha Long Bay.</p>",
        exampleTitle: "Ví dụ mẫu",
        exampleProblem: "Hoàn thành câu: 'She ___ going to travel by train.'",
        exampleSteps: "Chủ ngữ là 'She' (ngôi thứ 3 số ít) nên động từ to-be là 'is'.",
        exampleResult: "She is going to travel by train.",
        summaryItems: [
          "I + am going to...",
          "He / She / It + is going to...",
          "You / We / They + are going to...",
        ],
      },
      exercises: [
        {
          questionType: "single_choice",
          difficulty: "easy",
          promptText: "Chọn đáp án đúng: \"We ___ going to visit Nha Trang next week.\"",
          payload: {
            options: [
              { id: "a", text: "am" },
              { id: "b", text: "is" },
              { id: "c", text: "are" },
              { id: "d", text: "be" },
            ],
            correct_option_id: "c",
          },
          hint: "Chủ ngữ 'We' (chúng tôi) đi với động từ to-be nào?",
          explanation: "We đi với 'are': We are going to visit Nha Trang.",
          gameCompatible: true,
        },
        {
          questionType: "ordering",
          difficulty: "medium",
          promptText: "Sắp xếp các từ thành câu hỏi hoàn chỉnh:",
          payload: {
            items: [
              { id: "e1", text: "What" },
              { id: "e2", text: "are you" },
              { id: "e3", text: "going to do" },
              { id: "e4", text: "tomorrow?" },
            ],
          },
          hint: "Từ để hỏi 'What' đứng đầu câu.",
          explanation: "What are you going to do tomorrow?",
          gameCompatible: true,
        },
      ],
    },
  ];

  for (const sample of samples) {
    const chapter = await prisma.chapter.create({
      data: {
        subjectId: sample.subjectId,
        grade: sample.grade,
        textbookSeriesId: books.gdpt2018,
        title: sample.chapterTitle,
        description: sample.chapterDesc,
        orderIndex: sample.orderIndex,
      },
    });

    await prisma.lesson.create({
      data: {
        chapterId: chapter.id,
        title: sample.title,
        slug: sample.slug,
        summary: sample.summary,
        orderIndex: 1,
        status: "published",
        publishedAt: new Date(),
        createdById: teacherId,
        updatedById: teacherId,
        gameConfig: JSON.stringify({
          enabled: true,
          template: sample.gameTemplate,
          title: sample.gameTitle,
        }),
        theoryBlocks: {
          create: [
            {
              blockType: "objective",
              title: "Mục tiêu bài học",
              orderIndex: 1,
              content: JSON.stringify({ items: sample.theory.objectives }),
            },
            {
              blockType: "concept",
              title: sample.theory.conceptTitle,
              orderIndex: 2,
              content: JSON.stringify({
                html: sample.theory.conceptHtml,
                image_url: sample.theory.conceptImage || "",
                audio_url: sample.theory.conceptAudio || "",
                caption: sample.theory.conceptCaption || "",
              }),
            },
            {
              blockType: "rule_callout",
              title: sample.theory.ruleTitle,
              orderIndex: 3,
              content: JSON.stringify({
                label: sample.theory.ruleLabel,
                formula: sample.theory.ruleFormula || "",
                html: sample.theory.ruleHtml,
              }),
            },
            {
              blockType: "worked_example",
              title: sample.theory.exampleTitle,
              orderIndex: 4,
              content: JSON.stringify({
                problem: sample.theory.exampleProblem,
                steps: sample.theory.exampleSteps,
                result: sample.theory.exampleResult,
              }),
            },
            {
              blockType: "summary",
              title: "Tóm tắt nhanh",
              orderIndex: 5,
              content: JSON.stringify({ items: sample.theory.summaryItems }),
            },
          ],
        },
        exercises: {
          create: sample.exercises.map((ex, idx) => ({
            questionType: ex.questionType,
            difficulty: ex.difficulty,
            orderIndex: idx + 1,
            prompt: JSON.stringify({ text: ex.promptText }),
            payload: JSON.stringify(ex.payload),
            hint: ex.hint,
            explanation: ex.explanation,
            gameCompatible: ex.gameCompatible,
          })),
        },
      },
    });
  }
}
