import type { PrismaClient } from "@prisma/client";
import type { GameTemplate } from "../src/types/curriculum";

interface SeedMath3Context {
  prisma: PrismaClient;
  teacherId: string;
  pMathId: string;
  textbookSeriesId: string;
}

interface Math3TopicDef {
  key: string;
  orderIndex: number;
  title: string;
  description: string;
}

interface Math3SampleLessonDef {
  topicKey: string;
  orderIndex: number;
  title: string;
  slug: string;
  summary: string;
  gameTemplate: GameTemplate;
  gameTitle: string;
  // Cột 3 — Khám phá (Hình thành kiến thức / Ôn tập)
  theoryBlocks: {
    blockType: "objective" | "concept" | "worked_example" | "rule_callout";
    title: string;
    content: Record<string, unknown>;
  }[];
  // Cột 4 — Vận dụng (Trò chơi – Bài tập tương tác)
  exercises: {
    questionType:
      | "single_choice"
      | "multiple_choice"
      | "fill_in_blank"
      | "matching"
      | "ordering";
    difficulty: "easy" | "medium" | "hard";
    promptText: string;
    imageUrl?: string;
    payload: Record<string, unknown>;
    hint: string;
    explanation: string;
    gameCompatible: boolean;
  }[];
}

export const MATH3_TOPICS: Math3TopicDef[] = [
  {
    key: "cd1",
    orderIndex: 1,
    title: "Chủ đề 1: Ôn tập và bổ sung",
    description:
      "Bài 1–8: Số đến 1 000; cộng, trừ; thành phần phép tính; bảng nhân/chia 2, 3, 4, 5; hình học và đo lường.",
  },
  {
    key: "cd2",
    orderIndex: 2,
    title: "Chủ đề 2: Bảng nhân, bảng chia",
    description:
      "Bài 9–15: Bảng nhân/chia 6, 7, 8, 9; tìm thành phần phép nhân, phép chia; một phần mấy.",
  },
  {
    key: "cd3",
    orderIndex: 3,
    title: "Chủ đề 3: Làm quen với hình phẳng, hình khối",
    description:
      "Bài 16–22: Điểm ở giữa, trung điểm; hình tròn; góc; hình tam giác, tứ giác, chữ nhật, vuông; thực hành vẽ; khối lập phương, khối hộp chữ nhật.",
  },
  {
    key: "cd4",
    orderIndex: 4,
    title: "Chủ đề 4: Phép nhân, phép chia trong phạm vi 100",
    description:
      "Bài 23–29: Nhân số có hai chữ số với số có một chữ số; gấp/giảm một số nhiều lần; chia hết/có dư; chia số có hai chữ số; bài toán hai bước.",
  },
  {
    key: "cd5",
    orderIndex: 5,
    title: "Chủ đề 5: Một số đơn vị đo độ dài, khối lượng, dung tích, nhiệt độ",
    description:
      "Bài 30–35: Mi-li-mét, gam, mi-li-lít, nhiệt độ và độ C; thực hành đo lường.",
  },
  {
    key: "cd6",
    orderIndex: 6,
    title: "Chủ đề 6: Phép nhân, phép chia trong phạm vi 1 000",
    description:
      "Bài 36–40: Nhân/chia số có ba chữ số với số có một chữ số; biểu thức số; so sánh số lớn gấp mấy lần số bé.",
  },
  {
    key: "cd7",
    orderIndex: 7,
    title: "Chủ đề 7: Ôn tập học kì I",
    description:
      "Bài 41–44: Ôn nhân/chia, biểu thức số, hình học, đo lường và tổng hợp.",
  },
];

export const MATH3_SAMPLE_LESSONS: Math3SampleLessonDef[] = [
  // 1. Bài 1 (Chủ đề 1)
  {
    topicKey: "cd1",
    orderIndex: 1,
    title: "Bài 1: Ôn tập các số đến 1 000",
    slug: "lop-3-toan-on-tap-cac-so-den-1000",
    summary:
      "Tuần 1 • Ôn tập – không dạy kiến thức mới (2 tiết). Đọc, viết, phân tích và so sánh các số đến 1 000.",
    gameTemplate: "train_sort",
    gameTitle: "Đường đua số 1 000",
    theoryBlocks: [
      {
        blockType: "objective",
        title: "Mục tiêu cần đạt",
        content: {
          items: [
            "Đọc, viết và sắp xếp được các số trong phạm vi 1 000.",
            "Nhận biết hàng trăm, hàng chục, hàng đơn vị; phân tích số thành tổng các trăm, chục, đơn vị.",
          ],
        },
      },
      {
        blockType: "concept",
        title: "Khám phá: Hàng trăm, hàng chục, hàng đơn vị",
        content: {
          image_url: "/media/g3-math-place-value.svg",
          audio_url: "/uploads/sample-chime.wav",
          caption: "Phân tích số có ba chữ số theo trăm, chục, đơn vị",
          html: "<p><em>(Bài ôn tập thực hành)</em> Quan sát các bó thẻ trăm, chục và đơn vị:</p><ul><li><strong>Khởi động:</strong> Đếm số thẻ trăm, thẻ chục, thẻ đơn vị để gọi tên số.</li><li><strong>Ôn so sánh:</strong> So hàng trăm trước, nếu bằng nhau thì so hàng chục, rồi đến hàng đơn vị.</li><li><strong>Chốt:</strong> Vị trí chữ số quyết định giá trị; chữ số <strong>0</strong> ở một hàng vẫn cần được viết để giữ đúng cấu tạo số.</li></ul>",
        },
      },
      {
        blockType: "worked_example",
        title: "Thao tác mẫu: Tách và ghép số",
        content: {
          problem:
            "Tách số 426 thành trăm, chục, đơn vị và ghép ngược các thẻ 300, 50, 8 thành một số.",
          steps:
            "1. Tách số 426: gồm 4 trăm, 2 chục, 6 đơn vị (426 = 400 + 20 + 6).\n2. Ghép ngược: 300 + 50 + 8 gồm 3 trăm, 5 chục, 8 đơn vị → viết là 358.",
          result: "426 = 400 + 20 + 6; ghép 300, 50, 8 được 358.",
        },
      },
      {
        blockType: "rule_callout",
        title: "Em ghi nhớ",
        content: {
          label: "EM GHI NHỚ",
          formula:
            "\\overline{abc} = a \\text{ trăm} + b \\text{ chục} + c \\text{ đơn vị}",
          html: "<p>Số có ba chữ số gồm <strong>hàng trăm, hàng chục, hàng đơn vị</strong>; giá trị mỗi chữ số phụ thuộc vào vị trí.</p>",
        },
      },
    ],
    exercises: [
      {
        questionType: "single_choice",
        difficulty: "easy",
        promptText:
          "Xưởng lắp ráp số: Quan sát hình các thẻ trăm, chục, đơn vị. Số gồm 3 trăm, 4 chục, 2 đơn vị là số nào?",
        imageUrl: "/media/g3-math-1000-blocks.svg",
        payload: {
          options: [
            { id: "a", text: "324" },
            { id: "b", text: "342" },
            { id: "c", text: "432" },
            { id: "d", text: "243" },
          ],
          correct_option_id: "b",
        },
        hint: "Viết lần lượt chữ số hàng trăm (3), hàng chục (4), hàng đơn vị (2).",
        explanation: "3 trăm, 4 chục, 2 đơn vị ghép thành số 342.",
        gameCompatible: true,
      },
      {
        questionType: "fill_in_blank",
        difficulty: "easy",
        promptText:
          "Xưởng lắp ráp số: Viết số và phân tích cấu tạo các số sau:",
        payload: {
          template_text:
            "5 trăm, 0 chục, 7 đơn vị → {{blank_1}}; Số 608 gồm {{blank_2}} trăm, {{blank_3}} chục, {{blank_4}} đơn vị.",
          answers: [
            { blank_id: "blank_1", accepted_values: ["507"] },
            { blank_id: "blank_2", accepted_values: ["6"] },
            { blank_id: "blank_3", accepted_values: ["0"] },
            { blank_id: "blank_4", accepted_values: ["8"] },
          ],
        },
        hint: "Khi một hàng không có thẻ nào, ta viết chữ số 0 để giữ đúng vị trí hàng đó.",
        explanation:
          "5 trăm, 0 chục, 7 đơn vị là 507; số 608 gồm 6 trăm, 0 chục, 8 đơn vị.",
        gameCompatible: true,
      },
      {
        questionType: "single_choice",
        difficulty: "easy",
        promptText:
          "Đường đua số 1 000: Số đọc là \"bảy trăm linh năm\" được viết như thế nào?",
        payload: {
          options: [
            { id: "a", text: "750" },
            { id: "b", text: "705" },
            { id: "c", text: "507" },
            { id: "d", text: "7005" },
          ],
          correct_option_id: "b",
        },
        hint: "\"Linh năm\" cho biết hàng chục là 0 và hàng đơn vị là 5.",
        explanation: "Số \"bảy trăm linh năm\" gồm 7 trăm, 0 chục, 5 đơn vị → 705.",
        gameCompatible: true,
      },
      {
        questionType: "single_choice",
        difficulty: "medium",
        promptText: "Đường đua số 1 000: Điền dấu thích hợp vào chỗ chấm: $698 \\; \\dots \\; 706$",
        payload: {
          options: [
            { id: "a", text: ">" },
            { id: "b", text: "<" },
            { id: "c", text: "=" },
          ],
          correct_option_id: "b",
        },
        hint: "So sánh chữ số hàng trăm trước: 6 trăm so với 7 trăm.",
        explanation: "Vì 6 trăm < 7 trăm nên $698 < 706$.",
        gameCompatible: true,
      },
      {
        questionType: "ordering",
        difficulty: "medium",
        promptText:
          "Đường đua số 1 000: Sắp xếp các số sau theo thứ tự TỪ BÉ ĐẾN LỚN:",
        payload: {
          items: [
            { id: "n1", text: "54" },
            { id: "n2", text: "405" },
            { id: "n3", text: "450" },
            { id: "n4", text: "504" },
          ],
        },
        hint: "Số có 2 chữ số bé hơn số có 3 chữ số; sau đó so sánh hàng trăm rồi hàng chục.",
        explanation: "Thứ tự đúng từ bé đến lớn là: 54 < 405 < 450 < 504.",
        gameCompatible: true,
      },
      {
        questionType: "fill_in_blank",
        difficulty: "medium",
        promptText:
          "Bảng số bị khuyết: Điền các số còn thiếu vào chỗ trống theo quy luật dãy số:",
        payload: {
          template_text:
            "398, 399, {{blank_1}}, 401  |  520, 530, {{blank_2}}, 550  |  700, 800, {{blank_3}}, 1 000",
          answers: [
            { blank_id: "blank_1", accepted_values: ["400"] },
            { blank_id: "blank_2", accepted_values: ["540"] },
            { blank_id: "blank_3", accepted_values: ["900"] },
          ],
        },
        hint: "Dãy 1 đếm thêm 1; dãy 2 đếm thêm 10; dãy 3 đếm thêm 100.",
        explanation: "Các số lần lượt là: 400 (thêm 1), 540 (thêm 10), 900 (thêm 100).",
        gameCompatible: false,
      },
    ],
  },

  // 2. Bài 3 (Chủ đề 1)
  {
    topicKey: "cd1",
    orderIndex: 2,
    title: "Bài 3: Tìm thành phần trong phép cộng, phép trừ",
    slug: "lop-3-toan-tim-thanh-phan-phep-cong-tru",
    summary:
      "Tuần 1–2 • Củng cố và hệ thống hóa (2 tiết). Tìm số hạng, số bị trừ và số trừ chưa biết.",
    gameTemplate: "flip_match",
    gameTitle: "Ghép bộ ba phép cộng & phép trừ",
    theoryBlocks: [
      {
        blockType: "objective",
        title: "Mục tiêu cần đạt",
        content: {
          items: [
            "Gọi đúng tên số hạng, tổng; số bị trừ, số trừ, hiệu.",
            "Tìm số chưa biết bằng mối quan hệ giữa các thành phần trong phép cộng và phép trừ.",
          ],
        },
      },
      {
        blockType: "concept",
        title: "Khám phá: Cân thăng bằng & tên các thành phần",
        content: {
          image_url: "/media/g3-math-balance-unknown.svg",
          audio_url: "/uploads/sample-chime.wav",
          caption: "Mô hình cân thăng bằng tìm số hạng chưa biết",
          html: "<p>Trên <strong>cân thăng bằng</strong>, hai nhóm đồ vật gộp lại tạo thành <strong>tổng</strong>; lấy bớt một nhóm để tìm phần còn lại.</p><ul><li><strong>Phép cộng:</strong> Số hạng + Số hạng = Tổng.</li><li><strong>Phép trừ:</strong> Số bị trừ − Số trừ = Hiệu.</li></ul>",
        },
      },
      {
        blockType: "worked_example",
        title: "Thao tác mẫu: Tìm số chưa biết",
        content: {
          problem:
            "Tìm số thích hợp thay cho dấu □: a) $\\square + 26 = 70$   b) $85 - \\square = 32$",
          steps:
            "a) Tìm số hạng chưa biết: lấy Tổng trừ số hạng đã biết → □ = 70 − 26 = 44.\nb) Tìm số trừ chưa biết: lấy Số bị trừ trừ Hiệu → □ = 85 − 32 = 53.",
          result: "a) □ = 44   |   b) □ = 53",
        },
      },
      {
        blockType: "rule_callout",
        title: "Em ghi nhớ",
        content: {
          label: "EM GHI NHỚ",
          formula:
            "\\text{Số hạng} = \\text{Tổng} - \\text{Số hạng kia} \\quad|\\quad \\text{Số trừ} = \\text{Số bị trừ} - \\text{Hiệu}",
          html: "<p>Dùng <strong>phép tính ngược</strong> để tìm thành phần chưa biết: muốn tìm số bị trừ, lấy hiệu cộng số trừ.</p>",
        },
      },
    ],
    exercises: [
      {
        questionType: "single_choice",
        difficulty: "easy",
        promptText: "Cân thăng bằng số hạng: Tìm số thích hợp: $\\square + 18 = 45$",
        payload: {
          options: [
            { id: "a", text: "27" },
            { id: "b", text: "37" },
            { id: "c", text: "63" },
            { id: "d", text: "23" },
          ],
          correct_option_id: "a",
        },
        hint: "Muốn tìm số hạng chưa biết, em lấy Tổng (45) trừ số hạng đã biết (18).",
        explanation: "Ta có $45 - 18 = 27$. Thử lại: $27 + 18 = 45$.",
        gameCompatible: true,
      },
      {
        questionType: "fill_in_blank",
        difficulty: "medium",
        promptText: "Cân thăng bằng số hạng: Điền số hạng chưa biết vào ô trống:",
        payload: {
          template_text: "27 + {{blank_1}} = 63  và  125 + {{blank_2}} = 300",
          answers: [
            { blank_id: "blank_1", accepted_values: ["36"] },
            { blank_id: "blank_2", accepted_values: ["175"] },
          ],
        },
        hint: "Thực hiện phép trừ: 63 − 27 và 300 − 125.",
        explanation: "$63 - 27 = 36$ và $300 - 125 = 175$.",
        gameCompatible: true,
      },
      {
        questionType: "single_choice",
        difficulty: "medium",
        promptText: "Phòng điều tra phép trừ: Tìm số trừ trong phép tính $76 - \\square = 29$",
        payload: {
          options: [
            { id: "a", text: "47" },
            { id: "b", text: "57" },
            { id: "c", text: "105" },
            { id: "d", text: "43" },
          ],
          correct_option_id: "a",
        },
        hint: "Muốn tìm số trừ, lấy số bị trừ (76) trừ đi hiệu (29).",
        explanation: "Số trừ cần tìm là: $76 - 29 = 47$.",
        gameCompatible: true,
      },
      {
        questionType: "fill_in_blank",
        difficulty: "medium",
        promptText:
          "Phòng điều tra phép trừ: Tìm số bị trừ và số trừ còn thiếu:",
        payload: {
          template_text: "{{blank_1}} − 24 = 38  và  500 − {{blank_2}} = 175",
          answers: [
            { blank_id: "blank_1", accepted_values: ["62"] },
            { blank_id: "blank_2", accepted_values: ["325"] },
          ],
        },
        hint: "Tìm số bị trừ: lấy hiệu + số trừ (38 + 24). Tìm số trừ: lấy 500 − 175.",
        explanation: "$38 + 24 = 62$ và $500 - 175 = 325$.",
        gameCompatible: false,
      },
      {
        questionType: "matching",
        difficulty: "easy",
        promptText:
          "Ghép bộ ba kiểm tra: Nối mỗi phép trừ với kết quả đúng từ bộ thẻ (24, 16, 40) và (125, 75, 200):",
        payload: {
          pairs: [
            { id: "p1", left_item: "40 − 24", right_item: "16" },
            { id: "p2", left_item: "40 − 16", right_item: "24" },
            { id: "p3", left_item: "200 − 125", right_item: "75" },
            { id: "p4", left_item: "200 − 75", right_item: "125" },
          ],
        },
        hint: "Từ một phép cộng như 24 + 16 = 40 ta viết được ngay hai phép trừ tương ứng.",
        explanation:
          "40 − 24 = 16; 40 − 16 = 24; 200 − 125 = 75; 200 − 75 = 125.",
        gameCompatible: true,
      },
    ],
  },

  // 3. Bài 14 (Chủ đề 2)
  {
    topicKey: "cd2",
    orderIndex: 1,
    title: "Bài 14: Một phần mấy",
    slug: "lop-3-toan-mot-phan-may",
    summary:
      "Tuần 6 • Khám phá kiến thức mới (2 tiết). Nhận biết, đọc và viết 1/2, 1/3, 1/4, 1/5 qua hình và nhóm đồ vật.",
    gameTemplate: "obstacle_run",
    gameTitle: "Tiệm bánh chia đều — Một phần mấy",
    theoryBlocks: [
      {
        blockType: "objective",
        title: "Mục tiêu cần đạt",
        content: {
          items: [
            "Nhận biết một phần mấy của đơn vị qua hình được chia thành các phần bằng nhau.",
            "Đọc, viết và nhận diện một phần hai, một phần ba… trong các hình và nhóm đồ vật phù hợp bài học.",
          ],
        },
      },
      {
        blockType: "concept",
        title: "Khám phá: Chia thành các phần bằng nhau",
        content: {
          image_url: "/media/g3-math-unit-fractions.svg",
          audio_url: "/uploads/sample-chime.wav",
          caption: "Minh họa 1/2, 1/3 và 1/4 của một hình",
          html: "<ul><li>Chia một chiếc bánh thành <strong>2 phần bằng nhau</strong>; tô màu 1 phần và nói: <em>“một phần hai”</em> ($\\frac{1}{2}$).</li><li>Làm tương tự với 3, 4, 5 phần bằng nhau: nhớ rằng <strong>các phần phải bằng nhau</strong>.</li><li>Cách viết $\\frac{1}{2}, \\frac{1}{3}, \\frac{1}{4}$…: số dưới cho biết số phần bằng nhau, số trên cho biết lấy 1 phần.</li></ul>",
        },
      },
      {
        blockType: "worked_example",
        title: "Thao tác mẫu: Tìm một phần mấy của hình và nhóm đồ vật",
        content: {
          problem:
            "Chia đều 12 bông hoa thành 3 phần bằng nhau. Hỏi $\\frac{1}{3}$ số bông hoa là mấy bông hoa?",
          steps:
            "Bước 1: Chia đều toàn thể 12 bông hoa thành 3 nhóm bằng nhau.\nBước 2: Thực hiện phép chia $12 : 3 = 4$ (bông hoa).\nBước 3: Lấy 1 nhóm trong 3 nhóm đó.",
          result: "1/3 của 12 bông hoa là 4 bông hoa.",
        },
      },
      {
        blockType: "rule_callout",
        title: "Em ghi nhớ",
        content: {
          label: "EM GHI NHỚ",
          formula: "\\frac{1}{2}, \\quad \\frac{1}{3}, \\quad \\frac{1}{4}, \\quad \\frac{1}{5}",
          html: "<p><strong>Một phần mấy</strong> phải được lấy từ một đơn vị hoặc một nhóm được chia thành <strong>các phần bằng nhau</strong>.</p>",
        },
      },
    ],
    exercises: [
      {
        questionType: "single_choice",
        difficulty: "easy",
        promptText:
          "Tiệm bánh chia đều: Hình tròn bên dưới được chia thành 5 phần bằng nhau, đã tô màu 1 phần. Phần tô màu là phân số nào?",
        imageUrl: "/media/g3-math-fraction-quiz.svg",
        payload: {
          options: [
            { id: "a", text: "$\\frac{1}{4}$" },
            { id: "b", text: "$\\frac{1}{5}$" },
            { id: "c", text: "$\\frac{1}{3}$" },
            { id: "d", text: "$\\frac{1}{2}$" },
          ],
          correct_option_id: "b",
        },
        hint: "Đếm tổng số phần bằng nhau của hình tròn (5 phần) và số phần được tô màu (1 phần).",
        explanation: "Hình tròn chia làm 5 phần bằng nhau, tô màu 1 phần nên biểu diễn $\\frac{1}{5}$.",
        gameCompatible: true,
      },
      {
        questionType: "matching",
        difficulty: "medium",
        promptText:
          "Tiệm bánh chia đều: Ghép cách chia hình bằng nhau với kí hiệu phân số đúng:",
        payload: {
          pairs: [
            { id: "f1", left_item: "Tô 1 trong 2 phần bằng nhau", right_item: "1/2" },
            { id: "f2", left_item: "Tô 1 trong 3 phần bằng nhau", right_item: "1/3" },
            { id: "f3", left_item: "Tô 1 trong 4 phần bằng nhau", right_item: "1/4" },
            { id: "f4", left_item: "Tô 1 trong 5 phần bằng nhau", right_item: "1/5" },
          ],
        },
        hint: "Số phần bằng nhau viết ở dưới, lấy 1 phần viết số 1 ở trên.",
        explanation: "Tương ứng là 1/2, 1/3, 1/4, 1/5.",
        gameCompatible: true,
      },
      {
        questionType: "single_choice",
        difficulty: "medium",
        promptText: "Một phần mấy trong vườn: $\\frac{1}{2}$ của $8$ quả táo là mấy quả?",
        payload: {
          options: [
            { id: "a", text: "2 quả" },
            { id: "b", text: "4 quả" },
            { id: "c", text: "6 quả" },
            { id: "d", text: "16 quả" },
          ],
          correct_option_id: "b",
        },
        hint: "Chia đều 8 quả thành 2 phần bằng nhau: 8 : 2.",
        explanation: "Ta lấy $8 : 2 = 4$ (quả).",
        gameCompatible: true,
      },
      {
        questionType: "fill_in_blank",
        difficulty: "medium",
        promptText: "Một phần mấy trong vườn: Điền số thích hợp vào chỗ trống:",
        payload: {
          template_text:
            "1/3 của 12 bông hoa là {{blank_1}} bông; 1/4 của 20 viên bi là {{blank_2}} viên; 1/5 của 15 chiếc lá là {{blank_3}} chiếc lá.",
          answers: [
            { blank_id: "blank_1", accepted_values: ["4"] },
            { blank_id: "blank_2", accepted_values: ["5"] },
            { blank_id: "blank_3", accepted_values: ["3"] },
          ],
        },
        hint: "Thực hiện các phép chia đều: 12 : 3, 20 : 4 và 15 : 5.",
        explanation: "12 : 3 = 4 bông; 20 : 4 = 5 viên; 15 : 5 = 3 chiếc lá.",
        gameCompatible: false,
      },
      {
        questionType: "single_choice",
        difficulty: "hard",
        promptText:
          "Vì sao một hình tròn chia thành 4 phần KHÔNG bằng nhau và tô màu 1 phần thì KHÔNG biểu diễn $\\frac{1}{4}$?",
        payload: {
          options: [
            { id: "a", text: "Vì các phần không bằng nhau" },
            { id: "b", text: "Vì hình tròn có quá nhiều phần" },
            { id: "c", text: "Vì chưa tô đủ 2 phần" },
            { id: "d", text: "Vì hình tròn nhỏ hơn hình vuông" },
          ],
          correct_option_id: "a",
        },
        hint: "Nhớ lại khung Em ghi nhớ: điều kiện bắt buộc khi chia một đơn vị.",
        explanation:
          "Một phần mấy phải được lấy từ một đơn vị chia thành các phần BẰNG NHAU.",
        gameCompatible: true,
      },
    ],
  },

  // 4. Bài 17 (Chủ đề 3)
  {
    topicKey: "cd3",
    orderIndex: 1,
    title: "Bài 17: Hình tròn. Tâm, bán kính, đường kính của hình tròn",
    slug: "lop-3-toan-hinh-tron-tam-ban-kinh-duong-kinh",
    summary:
      "Tuần 7 • Khám phá kiến thức mới (1 tiết). Nhận biết tâm, bán kính, đường kính và mối quan hệ độ dài.",
    gameTemplate: "flip_match",
    gameTitle: "Thợ sửa bánh xe — Hình tròn tâm O",
    theoryBlocks: [
      {
        blockType: "objective",
        title: "Mục tiêu cần đạt",
        content: {
          items: [
            "Nhận biết tâm của hình tròn, bán kính và đường kính.",
            "Phân biệt bán kính với đường kính qua hình vẽ và đồ vật thực tế.",
          ],
        },
      },
      {
        blockType: "concept",
        title: "Khám phá: Tâm, bán kính và đường kính",
        content: {
          image_url: "/media/g3-math-circle.svg",
          audio_url: "/uploads/sample-chime.wav",
          caption: "Hình tròn tâm O, bán kính OA, OB và đường kính CD",
          html: "<ul><li>Quan sát bánh xe tròn có điểm <strong>O</strong> ở chính giữa: <strong>O là tâm</strong> của hình tròn.</li><li>Nối tâm <strong>O</strong> với một điểm trên đường tròn ta tạo thành <strong>bán kính</strong> (như OA, OB).</li><li>Nối hai điểm trên đường tròn sao cho đoạn thẳng <strong>đi qua tâm O</strong> ta tạo thành <strong>đường kính</strong> (như CD).</li></ul>",
        },
      },
      {
        blockType: "worked_example",
        title: "Thao tác mẫu: Liên hệ giữa đường kính và bán kính",
        content: {
          problem:
            "Cho hình tròn tâm O có bán kính OA = 4 cm. Tính độ dài đường kính CD của hình tròn đó.",
          steps:
            "Trong cùng một hình tròn, đường kính đi qua tâm và dài gấp hai lần bán kính.\nTa tính: 4 × 2 = 8 (cm).",
          result: "Đường kính CD dài 8 cm.",
        },
      },
      {
        blockType: "rule_callout",
        title: "Em ghi nhớ",
        content: {
          label: "EM GHI NHỚ",
          formula: "\\text{Đường kính} = 2 \\times \\text{Bán kính}",
          html: "<p><strong>Đường kính</strong> đi qua tâm và bằng <strong>hai lần bán kính</strong>.</p>",
        },
      },
    ],
    exercises: [
      {
        questionType: "matching",
        difficulty: "easy",
        promptText:
          "Thợ sửa bánh xe: Quan sát hình tròn tâm O (các đoạn OA, OB, CD với CD đi qua O) và ghép tên gọi đúng:",
        imageUrl: "/media/g3-math-circle-quiz.svg",
        payload: {
          pairs: [
            { id: "c1", left_item: "Điểm O ở chính giữa", right_item: "Tâm hình tròn" },
            { id: "c2", left_item: "Đoạn thẳng OA", right_item: "Bán kính" },
            { id: "c3", left_item: "Đoạn thẳng CD đi qua O", right_item: "Đường kính" },
          ],
        },
        hint: "Tâm ở chính giữa; bán kính nối tâm với đường tròn; đường kính đi qua tâm nối hai điểm trên đường tròn.",
        explanation: "O là tâm; OA, OB là bán kính; CD là đường kính.",
        gameCompatible: true,
      },
      {
        questionType: "multiple_choice",
        difficulty: "medium",
        promptText:
          "Quan sát hình tròn tâm O, chọn TẤT CẢ các đoạn thẳng là BÁN KÍNH:",
        imageUrl: "/media/g3-math-circle-quiz.svg",
        payload: {
          options: [
            { id: "a", text: "OA" },
            { id: "b", text: "OB" },
            { id: "c", text: "CD" },
            { id: "d", text: "AB" },
          ],
          correct_option_ids: ["a", "b"],
        },
        hint: "Bán kính là đoạn thẳng nối từ tâm O đến một điểm nằm trên đường tròn.",
        explanation: "OA và OB đều nối tâm O với một điểm trên đường tròn nên là bán kính.",
        gameCompatible: false,
      },
      {
        questionType: "single_choice",
        difficulty: "easy",
        promptText:
          "Ghép cặp đường kính: Hình tròn có bán kính $3\\text{ cm}$ thì đường kính dài bao nhiêu?",
        payload: {
          options: [
            { id: "a", text: "3 cm" },
            { id: "b", text: "5 cm" },
            { id: "c", text: "6 cm" },
            { id: "d", text: "9 cm" },
          ],
          correct_option_id: "c",
        },
        hint: "Đường kính dài gấp 2 lần bán kính.",
        explanation: "Độ dài đường kính là: $3 \\times 2 = 6\\text{ cm}$.",
        gameCompatible: true,
      },
      {
        questionType: "fill_in_blank",
        difficulty: "medium",
        promptText:
          "Ghép cặp đường kính: Điền độ dài còn thiếu vào chỗ trống:",
        payload: {
          template_text:
            "Đường kính 10 cm → bán kính là {{blank_1}} cm;  Bán kính 4 cm → đường kính là {{blank_2}} cm.",
          answers: [
            { blank_id: "blank_1", accepted_values: ["5"] },
            { blank_id: "blank_2", accepted_values: ["8"] },
          ],
        },
        hint: "Tìm bán kính lấy đường kính chia 2; tìm đường kính lấy bán kính nhân 2.",
        explanation: "10 : 2 = 5 cm; 4 × 2 = 8 cm.",
        gameCompatible: true,
      },
      {
        questionType: "single_choice",
        difficulty: "hard",
        promptText:
          "Một mặt đồng hồ hình tròn có đường kính $20\\text{ cm}$. Bán kính của mặt đồng hồ đó là bao nhiêu?",
        payload: {
          options: [
            { id: "a", text: "10 cm" },
            { id: "b", text: "20 cm" },
            { id: "c", text: "40 cm" },
            { id: "d", text: "5 cm" },
          ],
          correct_option_id: "a",
        },
        hint: "Lấy đường kính chia cho 2 để tìm bán kính.",
        explanation: "Bán kính mặt đồng hồ là: $20 : 2 = 10\\text{ cm}$.",
        gameCompatible: true,
      },
    ],
  },

  // 5. Bài 30 (Chủ đề 5)
  {
    topicKey: "cd5",
    orderIndex: 1,
    title: "Bài 30: Mi-li-mét",
    slug: "lop-3-toan-mi-li-met",
    summary:
      "Tuần 13 • Khám phá kiến thức mới (2 tiết). Nhận biết đơn vị mm, đọc thước chia mm và đổi cm, m sang mm.",
    gameTemplate: "obstacle_run",
    gameTitle: "Thợ đo chính xác — Mi-li-mét",
    theoryBlocks: [
      {
        blockType: "objective",
        title: "Mục tiêu cần đạt",
        content: {
          items: [
            "Nhận biết mi-li-mét là đơn vị đo độ dài nhỏ hơn xăng-ti-mét.",
            "Đọc, viết kí hiệu mm; đo và ước lượng độ dài phù hợp bằng thước có vạch mm.",
          ],
        },
      },
      {
        blockType: "concept",
        title: "Khám phá: Thước chia vạch mi-li-mét (mm)",
        content: {
          image_url: "/media/g3-math-millimeter.svg",
          audio_url: "/uploads/sample-chime.wav",
          caption: "1 cm = 10 mm và cách đặt thước từ vạch 0",
          html: "<ul><li>Quan sát thước có vạch <strong>cm</strong>: giữa hai số cm liên tiếp có <strong>10 khoảng nhỏ</strong>, mỗi khoảng nhỏ ứng với <strong>1 mm</strong>.</li><li><strong>Mi-li-mét</strong> viết tắt là <strong>mm</strong>.</li><li>Ta có: <strong>1 cm = 10 mm</strong> và <strong>1 m = 1 000 mm</strong>.</li></ul>",
        },
      },
      {
        blockType: "worked_example",
        title: "Thao tác mẫu: Đo độ dài đoạn thẳng bằng thước chia mm",
        content: {
          problem: "Đo độ dài chiếc bút chì ngắn đặt trên thước có vạch chia cm và mm.",
          steps:
            "Bước 1: Đặt một đầu của vật trùng với vạch 0 của thước.\nBước 2: Nhìn vạch ở đầu cuối của vật: qua vạch 2 cm thêm 3 vạch nhỏ.\nBước 3: Đọc kết quả: 2 cm = 20 mm, thêm 3 mm là 23 mm.",
          result: "Chiếc bút chì dài 23 mm.",
        },
      },
      {
        blockType: "rule_callout",
        title: "Em ghi nhớ",
        content: {
          label: "EM GHI NHỚ",
          formula: "1\\text{ cm} = 10\\text{ mm} \\quad|\\quad 1\\text{ m} = 1\\,000\\text{ mm}",
          html: "<p><strong>1 cm = 10 mm; 1 m = 1 000 mm</strong>; đo từ <strong>vạch 0</strong> và ghi đủ đơn vị đo.</p>",
        },
      },
    ],
    exercises: [
      {
        questionType: "single_choice",
        difficulty: "easy",
        promptText:
          "Thợ đo chính xác: Quan sát thước chia vạch mm, đoạn màu đỏ dài bao nhiêu mi-li-mét?",
        imageUrl: "/media/g3-math-ruler-quiz.svg",
        payload: {
          options: [
            { id: "a", text: "20 mm" },
            { id: "b", text: "23 mm" },
            { id: "c", text: "25 mm" },
            { id: "d", text: "30 mm" },
          ],
          correct_option_id: "b",
        },
        hint: "Đoạn bắt đầu từ vạch 0, đi qua vạch 2 cm (20 mm) thêm 3 vạch nhỏ nữa.",
        explanation: "2 cm = 20 mm, thêm 3 vạch nhỏ (3 mm) nên đoạn dài 23 mm.",
        gameCompatible: true,
      },
      {
        questionType: "single_choice",
        difficulty: "easy",
        promptText: "Thợ đo chính xác: $4\\text{ cm}$ bằng bao nhiêu mi-li-mét?",
        payload: {
          options: [
            { id: "a", text: "4 mm" },
            { id: "b", text: "14 mm" },
            { id: "c", text: "40 mm" },
            { id: "d", text: "400 mm" },
          ],
          correct_option_id: "c",
        },
        hint: "Nhớ rằng 1 cm = 10 mm.",
        explanation: "Vì $1\\text{ cm} = 10\\text{ mm}$ nên $4\\text{ cm} = 40\\text{ mm}$.",
        gameCompatible: true,
      },
      {
        questionType: "fill_in_blank",
        difficulty: "medium",
        promptText: "Xưởng đổi đơn vị: Điền số thích hợp vào chỗ trống:",
        payload: {
          template_text:
            "1 cm = {{blank_1}} mm;  3 cm = {{blank_2}} mm;  1 m = {{blank_3}} mm.",
          answers: [
            { blank_id: "blank_1", accepted_values: ["10"] },
            { blank_id: "blank_2", accepted_values: ["30"] },
            { blank_id: "blank_3", accepted_values: ["1000", "1 000"] },
          ],
        },
        hint: "1 cm = 10 mm và 1 m = 1 000 mm.",
        explanation: "1 cm = 10 mm; 3 cm = 30 mm; 1 m = 1 000 mm.",
        gameCompatible: false,
      },
      {
        questionType: "fill_in_blank",
        difficulty: "medium",
        promptText: "Xưởng đổi đơn vị: Tách số đo mm thành cm và mm:",
        payload: {
          template_text: "45 mm = {{blank_1}} cm {{blank_2}} mm.",
          answers: [
            { blank_id: "blank_1", accepted_values: ["4"] },
            { blank_id: "blank_2", accepted_values: ["5"] },
          ],
        },
        hint: "45 mm = 40 mm + 5 mm, mà 40 mm = 4 cm.",
        explanation: "Ta có 45 mm = 4 cm 5 mm.",
        gameCompatible: true,
      },
      {
        questionType: "single_choice",
        difficulty: "hard",
        promptText:
          "Một chiếc lá dài $58\\text{ mm}$. Em nên chọn chiếc thước nào để đo hết chiếc lá trong một lần đặt thước?",
        payload: {
          options: [
            { id: "a", text: "Thước dài 5 cm" },
            { id: "b", text: "Thước dài 10 cm" },
            { id: "c", text: "Thước dài 40 mm" },
            { id: "d", text: "Thước dài 3 cm" },
          ],
          correct_option_id: "b",
        },
        hint: "Đổi 5 cm = 50 mm, 10 cm = 100 mm; thước cần dài ít nhất 58 mm.",
        explanation:
          "Thước dài 10 cm (= 100 mm) lớn hơn 58 mm nên đo được chiếc lá trong một lần.",
        gameCompatible: true,
      },
      {
        questionType: "ordering",
        difficulty: "hard",
        promptText: "Sắp xếp các số đo độ dài sau theo thứ tự TỪ BÉ ĐẾN LỚN:",
        payload: {
          items: [
            { id: "m1", text: "9 mm" },
            { id: "m2", text: "1 cm" },
            { id: "m3", text: "23 mm" },
            { id: "m4", text: "4 cm" },
          ],
        },
        hint: "Đổi tất cả sang mm (1 cm = 10 mm, 4 cm = 40 mm) rồi xếp từ bé đến lớn.",
        explanation: "9 mm < 1 cm (10 mm) < 23 mm < 4 cm (40 mm).",
        gameCompatible: true,
      },
    ],
  },
];

export async function seedMath3Curriculum(ctx: SeedMath3Context): Promise<{
  chapterIds: Record<string, string>;
  firstLessonId: string;
}> {
  const { prisma, teacherId, pMathId, textbookSeriesId } = ctx;

  // Register SVG media assets for Grade 3 Math if not already present
  const svgAssets = [
    {
      fileUrl: "/media/g3-math-place-value.svg",
      fileName: "Toán 3 - Cấu tạo số trăm chục đơn vị.svg",
    },
    {
      fileUrl: "/media/g3-math-1000-blocks.svg",
      fileName: "Toán 3 - Thẻ trăm chục đơn vị 342.svg",
    },
    {
      fileUrl: "/media/g3-math-balance-unknown.svg",
      fileName: "Toán 3 - Cân thăng bằng tìm thành phần.svg",
    },
    {
      fileUrl: "/media/g3-math-unit-fractions.svg",
      fileName: "Toán 3 - Minh họa Một phần mấy.svg",
    },
    {
      fileUrl: "/media/g3-math-fraction-quiz.svg",
      fileName: "Toán 3 - Hình tròn 1 phần 5.svg",
    },
    {
      fileUrl: "/media/g3-math-circle.svg",
      fileName: "Toán 3 - Tâm bán kính đường kính hình tròn.svg",
    },
    {
      fileUrl: "/media/g3-math-circle-quiz.svg",
      fileName: "Toán 3 - Bài tập hình tròn tâm O.svg",
    },
    {
      fileUrl: "/media/g3-math-millimeter.svg",
      fileName: "Toán 3 - Thước chia mi-li-mét.svg",
    },
    {
      fileUrl: "/media/g3-math-ruler-quiz.svg",
      fileName: "Toán 3 - Bài tập đo 23 mm.svg",
    },
  ];

  for (const asset of svgAssets) {
    const exists = await prisma.mediaAsset.findFirst({
      where: { fileUrl: asset.fileUrl },
      select: { id: true },
    });
    if (!exists) {
      await prisma.mediaAsset.create({
        data: {
          fileUrl: asset.fileUrl,
          fileType: "image",
          fileName: asset.fileName,
          mimeType: "image/svg+xml",
          fileSize: 2200,
          uploadedById: teacherId,
        },
      });
    }
  }

  // Create all 7 Chủ đề for Toán 3 HK1
  const chapterIds: Record<string, string> = {};
  for (const topic of MATH3_TOPICS) {
    const ch = await prisma.chapter.create({
      data: {
        subjectId: pMathId,
        grade: 3,
        textbookSeriesId,
        title: topic.title,
        description: topic.description,
        orderIndex: topic.orderIndex,
      },
    });
    chapterIds[topic.key] = ch.id;
  }

  // Create 5 detailed sample lessons (Khám phá = Cột 3, Vận dụng = Cột 4)
  let firstLessonId = "";
  for (const lessonDef of MATH3_SAMPLE_LESSONS) {
    const chapterId = chapterIds[lessonDef.topicKey];
    const created = await prisma.lesson.create({
      data: {
        chapterId,
        title: lessonDef.title,
        slug: lessonDef.slug,
        summary: lessonDef.summary,
        orderIndex: lessonDef.orderIndex,
        status: "published",
        publishedAt: new Date(),
        createdById: teacherId,
        updatedById: teacherId,
        gameConfig: JSON.stringify({
          enabled: true,
          template: lessonDef.gameTemplate,
          title: lessonDef.gameTitle,
        }),
        theoryBlocks: {
          create: lessonDef.theoryBlocks.map((tb, idx) => ({
            blockType: tb.blockType,
            title: tb.title,
            orderIndex: idx + 1,
            content: JSON.stringify(tb.content),
          })),
        },
        exercises: {
          create: lessonDef.exercises.map((ex, idx) => ({
            questionType: ex.questionType,
            difficulty: ex.difficulty,
            orderIndex: idx + 1,
            prompt: JSON.stringify({ text: ex.promptText }),
            imageUrl: ex.imageUrl || null,
            payload: JSON.stringify(ex.payload),
            hint: ex.hint,
            explanation: ex.explanation,
            gameCompatible: ex.gameCompatible,
          })),
        },
      },
    });
    if (!firstLessonId) {
      firstLessonId = created.id;
    }
  }

  return { chapterIds, firstLessonId };
}
