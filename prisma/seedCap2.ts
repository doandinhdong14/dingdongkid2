import type { PrismaClient } from "@prisma/client";

interface SeedCap2Context {
  prisma: PrismaClient;
  teacherId: string;
  student2Id: string;
  sMathId: string;
  sLitId: string;
  sEngId: string;
  books: Record<string, string>;
  existingS7Math1ExIds: string[];
}

interface LessonTemplate {
  title: string;
  slug: string;
  summary: string;
  bookCode: string;
  chapterTitle: string;
  chapterDesc: string;
  theory: {
    objectives: string[];
    conceptTitle: string;
    conceptHtml: string;
    ruleTitle: string;
    ruleLabel: string;
    ruleFormula?: string;
    ruleHtml: string;
    exampleProblem: string;
    exampleSteps: string;
    exampleResult: string;
    summaryItems: string[];
  };
  exercises: {
    questionType: "single_choice" | "multiple_choice" | "fill_in_blank" | "matching" | "ordering";
    difficulty: "easy" | "medium" | "hard";
    promptText: string;
    payload: Record<string, unknown>;
    hint: string;
    explanation: string;
  }[];
}

export async function seedCap2FullData(ctx: SeedCap2Context) {
  const { prisma, teacherId, student2Id, sMathId, sLitId, sEngId, books } = ctx;

  const createChapterWithLesson = async (
    subjectId: string,
    grade: number,
    orderIndex: number,
    tpl: LessonTemplate
  ) => {
    const ch = await prisma.chapter.create({
      data: {
        subjectId,
        grade,
        textbookSeriesId: books.gdpt2018,
        title: tpl.chapterTitle,
        description: tpl.chapterDesc,
        orderIndex,
      },
    });

    const lesson = await prisma.lesson.create({
      data: {
        chapterId: ch.id,
        title: tpl.title,
        slug: tpl.slug,
        summary: tpl.summary,
        orderIndex: 1,
        status: "published",
        publishedAt: new Date(),
        createdById: teacherId,
        updatedById: teacherId,
        theoryBlocks: {
          create: [
            {
              blockType: "objective",
              title: "Mục tiêu bài học",
              orderIndex: 1,
              content: JSON.stringify({ items: tpl.theory.objectives }),
            },
            {
              blockType: "concept",
              title: tpl.theory.conceptTitle,
              orderIndex: 2,
              content: JSON.stringify({ html: tpl.theory.conceptHtml }),
            },
            {
              blockType: "rule_callout",
              title: tpl.theory.ruleTitle,
              orderIndex: 3,
              content: JSON.stringify({
                label: tpl.theory.ruleLabel,
                ...(tpl.theory.ruleFormula ? { formula: tpl.theory.ruleFormula } : {}),
                html: tpl.theory.ruleHtml,
              }),
            },
            {
              blockType: "worked_example",
              title: "Ví dụ mẫu",
              orderIndex: 4,
              content: JSON.stringify({
                problem: tpl.theory.exampleProblem,
                steps: tpl.theory.exampleSteps,
                result: tpl.theory.exampleResult,
              }),
            },
            {
              blockType: "summary",
              title: "Tóm tắt nhanh",
              orderIndex: 5,
              content: JSON.stringify({ items: tpl.theory.summaryItems }),
            },
          ],
        },
        exercises: {
          create: tpl.exercises.map((ex, i) => ({
            questionType: ex.questionType,
            difficulty: ex.difficulty,
            orderIndex: i + 1,
            prompt: JSON.stringify({ text: ex.promptText }),
            payload: JSON.stringify(ex.payload),
            hint: ex.hint,
            explanation: ex.explanation,
            gameCompatible: ex.questionType !== "multiple_choice",
          })),
        },
      },
      include: { exercises: true },
    });

    return lesson.exercises.map((e) => e.id);
  };

  // =========================================================================
  // LỚP 6 — TOÁN (2 chương), NGỮ VĂN (2 chương), TIẾNG ANH (2 chương)
  // =========================================================================
  const g6MathCh1Ex = await createChapterWithLesson(sMathId, 6, 1, {
    bookCode: "kntt",
    chapterTitle: "Chương I: Tập hợp các số tự nhiên",
    chapterDesc: "Tập hợp, số tự nhiên, phép tính và lũy thừa với số mũ tự nhiên.",
    title: "Bài 1: Tập hợp và phần tử của tập hợp",
    slug: "lop-6-toan-tap-hop-va-phan-tu",
    summary: "Cách viết tập hợp bằng liệt kê và chỉ ra tính chất đặc trưng; sử dụng kí hiệu thuộc, không thuộc.",
    theory: {
      objectives: [
        "Nhận biết được tập hợp và các phần tử của tập hợp.",
        "Sử dụng đúng kí hiệu $\\in$ (thuộc) và $\\notin$ (không thuộc).",
        "Biết cách mô tả tập hợp bằng hai cách: liệt kê và nêu tính chất đặc trưng.",
      ],
      conceptTitle: "Khái niệm Tập hợp",
      conceptHtml:
        "<p>Người ta thường đặt tên tập hợp bằng các chữ cái in hoa như $A, B, M, \\dots$. Các phần tử của tập hợp được viết trong hai dấu ngoặc nhọn <code>{ }</code>, cách nhau bởi dấu chấm phẩy <code>;</code>.</p>",
      ruleTitle: "Hai cách mô tả tập hợp",
      ruleLabel: "Ghi nhớ trọng tâm",
      ruleFormula: "A = \\{0; 1; 2; 3; 4\\} = \\{x \\in \\mathbb{N} \\mid x < 5\\}",
      ruleHtml:
        "<p><strong>Cách 1:</strong> Liệt kê các phần tử (mỗi phần tử chỉ viết một lần).<br/><strong>Cách 2:</strong> Chỉ ra tính chất đặc trưng cho các phần tử của tập hợp.</p>",
      exampleProblem: "Cho tập hợp $M = \\{x \\in \\mathbb{N} \\mid 2 < x \\le 6\\}$. Hãy viết $M$ bằng cách liệt kê phần tử.",
      exampleSteps:
        "Các số tự nhiên lớn hơn 2 và nhỏ hơn hoặc bằng 6 là: 3, 4, 5, 6.",
      exampleResult: "Vậy $M = \\{3; 4; 5; 6\\}$. Ta có $4 \\in M$ và $2 \\notin M$.",
      summaryItems: [
        "Tên tập hợp viết chữ in hoa, phần tử viết trong ngoặc nhọn.",
        "Kí hiệu $\\in$ đọc là 'thuộc', $\\notin$ đọc là 'không thuộc'.",
      ],
    },
    exercises: [
      {
        questionType: "single_choice",
        difficulty: "easy",
        promptText: "Cho tập hợp $A = \\{2; 4; 6; 8\\}$. Khẳng định nào sau đây ĐÚNG?",
        payload: {
          options: [
            { id: "a", text: "$5 \\in A$" },
            { id: "b", text: "$4 \\notin A$" },
            { id: "c", text: "$6 \\in A$" },
            { id: "d", text: "$2 \\notin A$" },
          ],
          correct_option_id: "c",
        },
        hint: "Kiểm tra xem số nào xuất hiện trong danh sách phần tử của A.",
        explanation: "Vì 6 nằm trong tập hợp $A = \\{2; 4; 6; 8\\}$ nên $6 \\in A$.",
      },
      {
        questionType: "multiple_choice",
        difficulty: "medium",
        promptText: "Chọn tất cả các số thuộc tập hợp $B = \\{x \\in \\mathbb{N} \\mid 5 \\le x < 9\\}$:",
        payload: {
          options: [
            { id: "a", text: "$5$" },
            { id: "b", text: "$7$" },
            { id: "c", text: "$9$" },
            { id: "d", text: "$8$" },
          ],
          correct_option_ids: ["a", "b", "d"],
        },
        hint: "Điều kiện $5 \\le x < 9$ lấy số 5 nhưng không lấy số 9.",
        explanation: "Tập hợp $B = \\{5; 6; 7; 8\\}$, nên các đáp án đúng là 5, 7, 8.",
      },
      {
        questionType: "fill_in_blank",
        difficulty: "easy",
        promptText: "Tính giá trị lũy thừa sau:",
        payload: {
          template_text: "Giá trị của $2^4$ là {{blank_1}} và $3^3$ là {{blank_2}}.",
          answers: [
            { blank_id: "blank_1", accepted_values: ["16"] },
            { blank_id: "blank_2", accepted_values: ["27"] },
          ],
        },
        hint: "$2^4 = 2 \\times 2 \\times 2 \\times 2$; $3^3 = 3 \\times 3 \\times 3$.",
        explanation: "$2^4 = 16$ và $3^3 = 27$.",
      },
    ],
  });

  const g6MathCh2Ex = await createChapterWithLesson(sMathId, 6, 2, {
    bookCode: "ctst",
    chapterTitle: "Chương II: Tính chia hết trong tập hợp số tự nhiên",
    chapterDesc: "Dấu hiệu chia hết cho 2, 3, 5, 9; ước chung lớn nhất và bội chung nhỏ nhất.",
    title: "Bài 2: Số nguyên tố, hợp số và phân tích thừa số nguyên tố",
    slug: "lop-6-toan-so-nguyen-to-uoc-boi",
    summary: "Phân biệt số nguyên tố, hợp số và tìm ƯCLN, BCNN của hai số.",
    theory: {
      objectives: [
        "Nhận biết số nguyên tố và hợp số.",
        "Biết phân tích một số tự nhiên lớn hơn 1 ra thừa số nguyên tố.",
      ],
      conceptTitle: "Số nguyên tố và Hợp số",
      conceptHtml:
        "<p><strong>Số nguyên tố</strong> là số tự nhiên lớn hơn 1, chỉ có hai ước là 1 và chính nó (VD: $2, 3, 5, 7, 11, 13\\dots$).<br/><strong>Hợp số</strong> là số tự nhiên lớn hơn 1, có nhiều hơn hai ước.</p>",
      ruleTitle: "Lưu ý đặc biệt với số 0 và số 1",
      ruleLabel: "Quy tắc",
      ruleFormula: "\\text{Số } 2 \\text{ là số nguyên tố chẵn duy nhất}",
      ruleHtml: "<p>Số 0 và số 1 không phải là số nguyên tố và cũng không phải là hợp số.</p>",
      exampleProblem: "Tìm $ƯCLN(24, 36)$.",
      exampleSteps: "Phân tích: $24 = 2^3 \\cdot 3$ và $36 = 2^2 \\cdot 3^2$.\nCác thừa số nguyên tố chung là 2 và 3 với số mũ nhỏ nhất lần lượt là 2 và 1.",
      exampleResult: "$ƯCLN(24, 36) = 2^2 \\cdot 3 = 12$.",
      summaryItems: [
        "Số nguyên tố nhỏ nhất là số 2.",
        "Muốn tìm ƯCLN, chọn các thừa số nguyên tố chung với số mũ nhỏ nhất.",
      ],
    },
    exercises: [
      {
        questionType: "matching",
        difficulty: "medium",
        promptText: "Ghép mỗi số với phân loại đúng của nó:",
        payload: {
          pairs: [
            { id: "p1", left_item: "Số 2", right_item: "Số nguyên tố chẵn duy nhất" },
            { id: "p2", left_item: "Số 1", right_item: "Không là nguyên tố, không là hợp số" },
            { id: "p3", left_item: "Số 9", right_item: "Hợp số lẻ nhỏ nhất" },
          ],
        },
        hint: "Kiểm tra số lượng ước của 2, 1 và 9.",
        explanation: "2 chỉ có ước 1 và 2; 1 chỉ có một ước; 9 có các ước 1, 3, 9.",
      },
      {
        questionType: "ordering",
        difficulty: "hard",
        promptText: "Sắp xếp các số nguyên tố sau theo thứ tự TĂNG DẦN:",
        payload: {
          items: [
            { id: "o1", text: "$7$" },
            { id: "o2", text: "$11$" },
            { id: "o3", text: "$13$" },
            { id: "o4", text: "$19$" },
          ],
        },
        hint: "So sánh giá trị các số từ bé đến lớn.",
        explanation: "Thứ tự tăng dần là $7 < 11 < 13 < 19$.",
      },
    ],
  });

  const g6LitCh1Ex = await createChapterWithLesson(sLitId, 6, 1, {
    bookCode: "kntt",
    chapterTitle: "Bài 1: Tôi và các bạn — Thực hành Tiếng Việt",
    chapterDesc: "Từ đơn, từ phức (từ ghép, từ láy) và nghĩa của từ.",
    title: "Thực hành Tiếng Việt: Từ đơn và Từ phức",
    slug: "lop-6-ngu-van-tu-don-tu-phuc",
    summary: "Phân biệt từ đơn, từ ghép, từ láy và tác dụng biểu đạt trong văn bản.",
    theory: {
      objectives: [
        "Nhận biết cấu tạo của từ đơn và từ phức.",
        "Phân biệt được từ ghép và từ láy trong câu văn.",
      ],
      conceptTitle: "Từ đơn và Từ phức",
      conceptHtml:
        "<p><strong>Từ đơn</strong> chỉ gồm một tiếng có nghĩa (VD: <em>nhà, cây, chạy</em>).<br/><strong>Từ phức</strong> gồm hai hay nhiều tiếng ghép lại, chia thành <strong>từ ghép</strong> và <strong>từ láy</strong>.</p>",
      ruleTitle: "Phân biệt Từ ghép & Từ láy",
      ruleLabel: "Ngữ pháp Tiếng Việt",
      ruleHtml:
        "<p><strong>Từ ghép:</strong> các tiếng có quan hệ với nhau về nghĩa (VD: <em>sách vở, xe đạp</em>).<br/><strong>Từ láy:</strong> các tiếng có quan hệ láy âm (VD: <em>lung linh, rì rào</em>).</p>",
      exampleProblem: "Phân loại các từ: <em>bàn ghế, long lanh, học sinh, vui vẻ</em>.",
      exampleSteps: "- <em>bàn ghế, học sinh</em>: các tiếng đều có nghĩa kết hợp → Từ ghép.\n- <em>long lanh, vui vẻ</em>: có quan hệ láy âm đầu 'l' và 'v' → Từ láy.",
      exampleResult: "Từ ghép: bàn ghế, học sinh. Từ láy: long lanh, vui vẻ.",
      summaryItems: [
        "1 tiếng = Từ đơn; từ 2 tiếng trở lên = Từ phức.",
        "Từ láy có tác dụng gợi hình, gợi cảm rất cao trong miêu tả.",
      ],
    },
    exercises: [
      {
        questionType: "single_choice",
        difficulty: "easy",
        promptText: "Từ nào dưới đây là từ láy?",
        payload: {
          options: [
            { id: "a", text: "Quần áo" },
            { id: "b", text: "Lấp lánh" },
            { id: "c", text: "Bút bi" },
            { id: "d", text: "Trường học" },
          ],
          correct_option_id: "b",
        },
        hint: "Tìm từ có sự lặp lại âm đầu và gợi tả ánh sáng.",
        explanation: "'Lấp lánh' là từ láy âm đầu 'l'; các từ còn lại là từ ghép.",
      },
      {
        questionType: "matching",
        difficulty: "medium",
        promptText: "Ghép từ với loại từ tương ứng:",
        payload: {
          pairs: [
            { id: "m1", left_item: "Mưa", right_item: "Từ đơn" },
            { id: "m2", left_item: "Đất nước", right_item: "Từ ghép" },
            { id: "m3", left_item: "Rì rào", right_item: "Từ láy" },
          ],
        },
        hint: "Đếm số tiếng và xét quan hệ nghĩa/âm.",
        explanation: "Mưa (1 tiếng → từ đơn); Đất nước (từ ghép); Rì rào (từ láy).",
      },
    ],
  });

  const g6LitCh2Ex = await createChapterWithLesson(sLitId, 6, 2, {
    bookCode: "cd",
    chapterTitle: "Bài 2: Truyện truyền thuyết và cổ tích",
    chapterDesc: "Đặc trưng thể loại truyền thuyết, truyện cổ tích và biện pháp tu từ so sánh, ẩn dụ.",
    title: "Biện pháp tu từ So sánh và Nhân hóa",
    slug: "lop-6-ngu-van-so-sanh-nhan-hoa",
    summary: "Nhận diện và phân tích tác dụng của phép so sánh và nhân hóa.",
    theory: {
      objectives: [
        "Hiểu khái niệm so sánh và nhân hóa.",
        "Phân tích được giá trị gợi hình, gợi cảm của hai biện pháp tu từ này.",
      ],
      conceptTitle: "So sánh và Nhân hóa",
      conceptHtml:
        "<p><strong>So sánh</strong> là đối chiếu sự vật, sự việc này với sự vật, sự việc khác có nét tương đồng.<br/><strong>Nhân hóa</strong> là gọi hoặc tả con vật, cây cối, đồ vật bằng những từ ngữ vốn dùng cho con người.</p>",
      ruleTitle: "Mô hình phép So sánh đầy đủ",
      ruleLabel: "Ghi nhớ",
      ruleHtml: "<p>Gồm 4 yếu tố: <strong>Vế A</strong> (sự vật được so sánh) + <strong>Phương diện so sánh</strong> + <strong>Từ so sánh</strong> (như, tựa, là...) + <strong>Vế B</strong> (sự vật dùng để so sánh).</p>",
      exampleProblem: "Tìm biện pháp tu từ trong câu: \"Trẻ em như búp trên cành.\"",
      exampleSteps: "Đối chiếu 'Trẻ em' với 'búp trên cành' qua từ so sánh 'như'.",
      exampleResult: "Phép tu từ So sánh — thể hiện vẻ đẹp non tơ, đầy sức sống của trẻ em.",
      summaryItems: [
        "So sánh làm nổi bật đặc điểm sự vật.",
        "Nhân hóa giúp thế giới vật thể trở nên gần gũi, sinh động như con người.",
      ],
    },
    exercises: [
      {
        questionType: "single_choice",
        difficulty: "medium",
        promptText: "Câu thơ \"Ông trời mặc áo giáp đen / Ra trận\" sử dụng biện pháp tu từ nào?",
        payload: {
          options: [
            { id: "a", text: "Nhân hóa" },
            { id: "b", text: "Điệp ngữ" },
            { id: "c", text: "Nói quá" },
            { id: "d", text: "Chơi chữ" },
          ],
          correct_option_id: "a",
        },
        hint: "Bầu trời được gọi là 'Ông' và có hành động 'mặc áo giáp', 'ra trận'.",
        explanation: "Tác giả Trần Đăng Khoa đã nhân hóa bầu trời bằng từ xưng hô 'Ông' và hành động của con người.",
      },
      {
        questionType: "fill_in_blank",
        difficulty: "easy",
        promptText: "Hoàn thành định nghĩa sau:",
        payload: {
          template_text: "Gọi hoặc tả con vật, đồ vật bằng từ ngữ dùng cho con người gọi là phép {{blank_1}}.",
          answers: [{ blank_id: "blank_1", accepted_values: ["nhân hóa"] }],
        },
        hint: "Bắt đầu bằng chữ 'nhân' (người).",
        explanation: "Đó là biện pháp tu từ nhân hóa.",
      },
    ],
  });

  const g6EngCh1Ex = await createChapterWithLesson(sEngId, 6, 1, {
    bookCode: "kntt",
    chapterTitle: "Unit 1: My New School",
    chapterDesc: "School vocabulary, Present Simple and Adverbs of Frequency.",
    title: "Grammar: Present Simple & Adverbs of Frequency",
    slug: "lop-6-tieng-anh-my-new-school",
    summary: "Cách dùng thì Hiện tại đơn và vị trí trạng từ chỉ tần suất (always, usually, often, sometimes, never).",
    theory: {
      objectives: [
        "Master Present Simple tense with regular verbs and 'to be'.",
        "Place adverbs of frequency accurately in a sentence.",
      ],
      conceptTitle: "Present Simple Tense",
      conceptHtml:
        "<p>Với chủ ngữ số ít (<code>He/She/It</code>), động từ thường thêm <code>-s</code> hoặc <code>-es</code>. Câu phủ định và nghi vấn mượn trợ động từ <code>do / does</code>.</p>",
      ruleTitle: "Position of Adverbs of Frequency",
      ruleLabel: "Grammar Rule",
      ruleHtml:
        "<p>Trạng từ tần suất (<em>always, usually, often, sometimes, rarely, never</em>) đứng <strong>sau động từ to be</strong> và <strong>trước động từ thường</strong>.</p>",
      exampleProblem: "Put 'often' in the correct place: \"Nam walks to school.\"",
      exampleSteps: "'walks' is an ordinary verb → 'often' goes before 'walks'.",
      exampleResult: "Nam often walks to school.",
      summaryItems: [
        "Be + Adverb (She is always punctual).",
        "Adverb + Main Verb (He usually studies at 7 p.m.).",
      ],
    },
    exercises: [
      {
        questionType: "single_choice",
        difficulty: "easy",
        promptText: "Phong _______ basketball with his friends every afternoon.",
        payload: {
          options: [
            { id: "a", text: "play" },
            { id: "b", text: "plays" },
            { id: "c", text: "playing" },
            { id: "d", text: "is play" },
          ],
          correct_option_id: "b",
        },
        hint: "Chủ ngữ 'Phong' là ngôi thứ ba số ít.",
        explanation: "Với chủ ngữ số ít 'Phong' ở thì hiện tại đơn, động từ thêm 's' → plays.",
      },
      {
        questionType: "ordering",
        difficulty: "medium",
        promptText: "Sắp xếp thành câu Tiếng Anh đúng ngữ pháp:",
        payload: {
          items: [
            { id: "i1", text: "Lan" },
            { id: "i2", text: "is always" },
            { id: "i3", text: "on time" },
            { id: "i4", text: "for class." },
          ],
        },
        hint: "Trạng từ tần suất đứng sau động từ 'is'.",
        explanation: "Câu đúng: 'Lan is always on time for class.'",
      },
    ],
  });

  const g6EngCh2Ex = await createChapterWithLesson(sEngId, 6, 2, {
    bookCode: "kntt",
    chapterTitle: "Unit 3: My Friends",
    chapterDesc: "Describing appearance and personality; Present Continuous for future plans.",
    title: "Grammar: Present Continuous Tense",
    slug: "lop-6-tieng-anh-my-friends-continuous",
    summary: "Cấu trúc thì Hiện tại tiếp diễn (S + am/is/are + V-ing) diễn tả hành động đang diễn ra.",
    theory: {
      objectives: [
        "Form affirmative, negative, and interrogative sentences in Present Continuous.",
        "Distinguish Present Simple and Present Continuous.",
      ],
      conceptTitle: "Present Continuous Form",
      conceptHtml:
        "<p>Công thức: <strong>S + am/is/are + V-ing</strong>. Dấu hiệu nhận biết: <em>now, right now, at the moment, Look!, Listen!</em></p>",
      ruleTitle: "Spelling Rules for V-ing",
      ruleLabel: "Grammar Note",
      ruleHtml:
        "<p>Động từ tận cùng là <code>e</code> câm: bỏ <code>e</code> rồi thêm <code>ing</code> (write → writing). Động từ 1 âm tiết kết thúc bằng 1 nguyên âm + 1 phụ âm: gấp đôi phụ âm cuối (run → running).</p>",
      exampleProblem: "Complete: \"Look! The boys (play) _______ football in the yard.\"",
      exampleSteps: "'Look!' signals an action happening right now; 'The boys' is plural → 'are playing'.",
      exampleResult: "Look! The boys are playing football in the yard.",
      summaryItems: [
        "I + am; He/She/It + is; You/We/They + are.",
        "Dùng với 'now, at the moment, Look!'",
      ],
    },
    exercises: [
      {
        questionType: "fill_in_blank",
        difficulty: "easy",
        promptText: "Chia động từ trong ngoặc ở thì Hiện tại tiếp diễn:",
        payload: {
          template_text: "Listen! Someone {{blank_1}} (sing) a beautiful song.",
          answers: [{ blank_id: "blank_1", accepted_values: ["is singing"] }],
        },
        hint: "'Someone' đi với động từ số ít 'is'.",
        explanation: "Với 'Listen!' và chủ ngữ 'Someone', ta chia 'is singing'.",
      },
      {
        questionType: "matching",
        difficulty: "medium",
        promptText: "Nối tính từ miêu tả tính cách với nghĩa Tiếng Việt:",
        payload: {
          pairs: [
            { id: "a1", left_item: "Friendly", right_item: "Thân thiện" },
            { id: "a2", left_item: "Hard-working", right_item: "Chăm chỉ" },
            { id: "a3", left_item: "Creative", right_item: "Sáng tạo" },
          ],
        },
        hint: "Đây là các từ vựng chủ đề My Friends.",
        explanation: "Friendly = Thân thiện; Hard-working = Chăm chỉ; Creative = Sáng tạo.",
      },
    ],
  });

  // =========================================================================
  // LỚP 7 — BỔ SUNG CHƯƠNG 2 CHO NGỮ VĂN & TIẾNG ANH
  // =========================================================================
  const g7LitCh2Ex = await createChapterWithLesson(sLitId, 7, 2, {
    bookCode: "ctst",
    chapterTitle: "Bài 2: Bài học cuộc sống — Truyện ngụ ngôn",
    chapterDesc: "Đặc điểm truyện ngụ ngôn và công dụng của dấu chấm lửng.",
    title: "Thực hành Tiếng Việt: Công dụng của dấu chấm lửng",
    slug: "lop-7-ngu-van-dau-cham-lung",
    summary: "Nhận biết các công dụng biểu đạt của dấu chấm lửng (...) trong văn bản.",
    theory: {
      objectives: [
        "Nắm được 4 công dụng phổ biến của dấu chấm lửng.",
        "Vận dụng dấu chấm lửng đúng ngữ cảnh khi viết đoạn văn.",
      ],
      conceptTitle: "Dấu chấm lửng (...)",
      conceptHtml:
        "<p>Dấu chấm lửng gồm ba dấu chấm đặt liền nhau <code>(...)</code> dùng để biểu thị nhiều sắc thái ý nghĩa khác nhau trong câu.</p>",
      ruleTitle: "Các công dụng chính",
      ruleLabel: "Ngữ pháp Tiếng Việt",
      ruleHtml:
        "<ul><li>Tỏ ý còn nhiều sự vật, hiện tượng tương tự chưa liệt kê hết.</li><li>Thể hiện chỗ lời nói bỏ dở hay ngập ngừng, ngắt quãng.</li><li>Làm giãn nhịp điệu câu văn, chuẩn bị cho sự xuất hiện của một từ ngữ biểu thị nội dung bất ngờ, hài hước.</li></ul>",
      exampleProblem: "Nêu công dụng dấu chấm lửng trong câu: \"Thể thao có nhiều môn: bóng đá, cầu lông, bơi lội...\"",
      exampleSteps: "Đứng sau phần liệt kê các môn thể thao.",
      exampleResult: "Tỏ ý còn nhiều môn thể thao khác chưa liệt kê hết.",
      summaryItems: [
        "Dấu chấm lửng luôn gồm đúng 3 dấu chấm.",
        "Phân biệt chức năng liệt kê chưa hết với chức năng ngập ngừng, bất ngờ.",
      ],
    },
    exercises: [
      {
        questionType: "single_choice",
        difficulty: "easy",
        promptText: "Trong câu \"Chúng em học nhiều môn: Toán, Văn, Anh, Khoa học...\", dấu chấm lửng dùng để làm gì?",
        payload: {
          options: [
            { id: "a", text: "Thể hiện sự ngập ngừng, xúc động" },
            { id: "b", text: "Tỏ ý còn nhiều môn học khác chưa liệt kê hết" },
            { id: "c", text: "Mô phỏng âm thanh kéo dài" },
            { id: "d", text: "Kết thúc câu hỏi" },
          ],
          correct_option_id: "b",
        },
        hint: "Câu đang liệt kê các môn học.",
        explanation: "Dấu chấm lửng đặt cuối dãy liệt kê biểu thị còn nhiều sự vật tương tự chưa kể hết.",
      },
      {
        questionType: "fill_in_blank",
        difficulty: "medium",
        promptText: "Điền từ thích hợp:",
        payload: {
          template_text: "Dấu chấm lửng gồm đúng {{blank_1}} dấu chấm đặt liền nhau.",
          answers: [{ blank_id: "blank_1", accepted_values: ["3", "ba"] }],
        },
        hint: "Quan sát kí hiệu (...).",
        explanation: "Dấu chấm lửng luôn gồm đúng 3 dấu chấm.",
      },
    ],
  });

  const g7EngCh2Ex = await createChapterWithLesson(sEngId, 7, 2, {
    bookCode: "kntt",
    chapterTitle: "Unit 3: Community Service",
    chapterDesc: "Past Simple tense & volunteer activities vocabulary.",
    title: "Grammar: Past Simple Tense",
    slug: "lop-7-tieng-anh-past-simple",
    summary: "Cấu trúc thì Quá khứ đơn với động từ thường có quy tắc và bất quy tắc.",
    theory: {
      objectives: [
        "Use Past Simple to talk about completed actions in the past.",
        "Memorize common irregular verbs: go-went, do-did, give-gave, donate-donated.",
      ],
      conceptTitle: "Past Simple Structure",
      conceptHtml:
        "<p>Khẳng định: <strong>S + V2/V-ed</strong>. Phủ định: <strong>S + didn't + V-inf</strong>. Nghi vấn: <strong>Did + S + V-inf?</strong></p>",
      ruleTitle: "Time Expressions",
      ruleLabel: "Signals",
      ruleHtml: "<p>Thường đi kèm: <em>yesterday, last week/month/year, ... ago, in 2020</em>.</p>",
      exampleProblem: "Complete: \"Last summer, our class (plant) _______ 50 trees in the park.\"",
      exampleSteps: "'Last summer' is in the past; 'plant' is regular → 'planted'.",
      exampleResult: "Last summer, our class planted 50 trees in the park.",
      summaryItems: [
        "Did/Didn't luôn đi với động từ nguyên mẫu (V-inf).",
        "Ghi nhớ bảng động từ bất quy tắc thông dụng.",
      ],
    },
    exercises: [
      {
        questionType: "single_choice",
        difficulty: "easy",
        promptText: "We _______ old books and warm clothes to poor children last month.",
        payload: {
          options: [
            { id: "a", text: "donate" },
            { id: "b", text: "donating" },
            { id: "c", text: "donated" },
            { id: "d", text: "will donate" },
          ],
          correct_option_id: "c",
        },
        hint: "Chú ý trạng ngữ 'last month'.",
        explanation: "'last month' là dấu hiệu thì Quá khứ đơn → donated.",
      },
      {
        questionType: "matching",
        difficulty: "medium",
        promptText: "Ghép động từ nguyên mẫu với dạng Quá khứ (V2) tương ứng:",
        payload: {
          pairs: [
            { id: "p1", left_item: "go", right_item: "went" },
            { id: "p2", left_item: "give", right_item: "gave" },
            { id: "p3", left_item: "teach", right_item: "taught" },
          ],
        },
        hint: "Đây là 3 động từ bất quy tắc quen thuộc.",
        explanation: "go → went; give → gave; teach → taught.",
      },
    ],
  });

  // =========================================================================
  // LỚP 8 — TOÁN (2 chương), NGỮ VĂN (2 chương), TIẾNG ANH (2 chương)
  // =========================================================================
  const g8MathCh1Ex = await createChapterWithLesson(sMathId, 8, 1, {
    bookCode: "kntt",
    chapterTitle: "Chương I: Đa thức nhiều biến",
    chapterDesc: "Đơn thức, đa thức, cộng trừ nhân chia đa thức.",
    title: "Bài 1: Đơn thức và Đa thức nhiều biến",
    slug: "lop-8-toan-don-thuc-da-thuc",
    summary: "Xác định bậc, hệ số, phần biến của đơn thức và thu gọn đa thức.",
    theory: {
      objectives: [
        "Nhận biết đơn thức, đơn thức thu gọn và bậc của đơn thức.",
        "Biết thu gọn đa thức và tính giá trị của đa thức tại giá trị cho trước của biến.",
      ],
      conceptTitle: "Đơn thức và Đa thức",
      conceptHtml:
        "<p><strong>Đơn thức</strong> là biểu thức đại số chỉ gồm một số, hoặc một biến, hoặc một tích giữa các số và các biến.<br/><strong>Đa thức</strong> là một tổng của những đơn thức.</p>",
      ruleTitle: "Bậc của đơn thức thu gọn",
      ruleLabel: "Công thức & Quy tắc",
      ruleFormula: "M = 3x^2y^3z \\implies \\text{Bậc của } M = 2 + 3 + 1 = 6",
      ruleHtml: "<p>Bậc của đơn thức có hệ số khác 0 là <strong>tổng số mũ của tất cả các biến</strong> có trong đơn thức đó.</p>",
      exampleProblem: "Thu gọn đa thức $P = 2x^2y - 3xy + 5x^2y + xy$.",
      exampleSteps: "Nhóm các hạng tử đồng dạng: $P = (2x^2y + 5x^2y) + (-3xy + xy)$.",
      exampleResult: "$P = 7x^2y - 2xy$ (bậc của đa thức là 3).",
      summaryItems: [
        "Chỉ cộng/trừ được các đơn thức đồng dạng (cùng phần biến).",
        "Bậc của đa thức là bậc cao nhất trong các hạng tử sau khi thu gọn.",
      ],
    },
    exercises: [
      {
        questionType: "single_choice",
        difficulty: "easy",
        promptText: "Bậc của đơn thức $-5x^3y^2z$ là bao nhiêu?",
        payload: {
          options: [
            { id: "a", text: "$5$" },
            { id: "b", text: "$6$" },
            { id: "c", text: "$3$" },
            { id: "d", text: "$-5$" },
          ],
          correct_option_id: "b",
        },
        hint: "Cộng số mũ của x, y và z (biến z có mũ 1).",
        explanation: "Tổng số mũ là $3 + 2 + 1 = 6$.",
      },
      {
        questionType: "fill_in_blank",
        difficulty: "medium",
        promptText: "Tính giá trị của biểu thức $A = x^2 + 2xy + y^2$ tại $x = 3, y = 2$:",
        payload: {
          template_text: "Giá trị của $A$ là {{blank_1}}.",
          answers: [{ blank_id: "blank_1", accepted_values: ["25"] }],
        },
        hint: "Nhận xét $x^2 + 2xy + y^2 = (x + y)^2$.",
        explanation: "$A = (3 + 2)^2 = 5^2 = 25$.",
      },
    ],
  });

  const g8MathCh2Ex = await createChapterWithLesson(sMathId, 8, 2, {
    bookCode: "kntt",
    chapterTitle: "Chương II: Hằng đẳng thức đáng nhớ",
    chapterDesc: "7 hằng đẳng thức đáng nhớ và phân tích đa thức thành nhân tử.",
    title: "Bài 6: Hiệu hai bình phương, Bình phương của một tổng/hiệu",
    slug: "lop-8-toan-hang-dang-thuc-dang-nho",
    summary: "Vận dụng linh hoạt các hằng đẳng thức để khai triển và tính nhanh.",
    theory: {
      objectives: [
        "Thuộc lòng và viết đúng 3 hằng đẳng thức đầu tiên.",
        "Vận dụng để khai triển biểu thức, rút gọn và tính nhẩm nhanh.",
      ],
      conceptTitle: "Ba hằng đẳng thức cơ bản",
      conceptHtml:
        "<p>Với hai biểu thức $A, B$ tùy ý, ta luôn có các đẳng thức sau:</p>",
      ruleTitle: "Công thức cần nhớ",
      ruleLabel: "Hằng đẳng thức 1–2–3",
      ruleFormula: "(A+B)^2 = A^2 + 2AB + B^2 \\quad | \\quad (A-B)^2 = A^2 - 2AB + B^2 \\quad | \\quad A^2 - B^2 = (A-B)(A+B)",
      ruleHtml: "<p>Chú ý dấu của $2AB$ trong bình phương của tổng và hiệu.</p>",
      exampleProblem: "Tính nhanh $99^2 - 1$.",
      exampleSteps: "Áp dụng hiệu hai bình phương: $99^2 - 1^2 = (99 - 1)(99 + 1) = 98 \\cdot 100$.",
      exampleResult: "$99^2 - 1 = 9800$.",
      summaryItems: [
        "Phân biệt $(A+B)^2$ với $A^2 + B^2$.",
        "$A^2 - B^2 = (A-B)(A+B)$ cực kì hữu ích khi phân tích thành nhân tử.",
      ],
    },
    exercises: [
      {
        questionType: "matching",
        difficulty: "medium",
        promptText: "Ghép vế trái với khai triển đúng ở vế phải:",
        payload: {
          pairs: [
            { id: "h1", left_item: "$(x + 2)^2$", right_item: "$x^2 + 4x + 4$" },
            { id: "h2", left_item: "$(x - 3)^2$", right_item: "$x^2 - 6x + 9$" },
            { id: "h3", left_item: "$x^2 - 9$", right_item: "$(x - 3)(x + 3)$" },
          ],
        },
        hint: "Áp dụng 3 hằng đẳng thức đầu tiên.",
        explanation: "$(x+2)^2 = x^2+4x+4$; $(x-3)^2 = x^2-6x+9$; $x^2-9 = (x-3)(x+3)$.",
      },
      {
        questionType: "multiple_choice",
        difficulty: "hard",
        promptText: "Chọn các đa thức phân tích ĐÚNG thành nhân tử:",
        payload: {
          options: [
            { id: "a", text: "$x^2 - 4 = (x-2)(x+2)$" },
            { id: "b", text: "$x^2 + 6x + 9 = (x+3)^2$" },
            { id: "c", text: "$x^2 - 10x + 25 = (x+5)^2$" },
            { id: "d", text: "$4x^2 - 1 = (2x-1)(2x+1)$" },
          ],
          correct_option_ids: ["a", "b", "d"],
        },
        hint: "Kiểm tra dấu trừ ở câu c.",
        explanation: "Câu c sai dấu vì $x^2 - 10x + 25 = (x - 5)^2$. Các câu a, b, d đều đúng.",
      },
    ],
  });

  const g8LitCh1Ex = await createChapterWithLesson(sLitId, 8, 1, {
    bookCode: "kntt",
    chapterTitle: "Bài 1: Câu chuyện của lịch sử — Thực hành Tiếng Việt",
    chapterDesc: "Biệt ngữ xã hội, từ ngữ địa phương và từ Hán Việt.",
    title: "Thực hành Tiếng Việt: Từ ngữ địa phương và Biệt ngữ xã hội",
    slug: "lop-8-ngu-van-tu-dia-phuong-biet-ngu",
    summary: "Hiểu phạm vi sử dụng của từ ngữ địa phương và biệt ngữ xã hội trong giao tiếp và văn học.",
    theory: {
      objectives: [
        "Phân biệt từ ngữ toàn dân, từ ngữ địa phương và biệt ngữ xã hội.",
        "Biết sử dụng đúng lúc, đúng chỗ để giữ sự trong sáng của Tiếng Việt.",
      ],
      conceptTitle: "Từ ngữ địa phương và Biệt ngữ xã hội",
      conceptHtml:
        "<p><strong>Từ ngữ địa phương</strong> là từ ngữ chỉ sử dụng ở một hoặc một số địa phương nhất định (VD: <em>má, mô, răng, rứa, bắp</em>).<br/><strong>Biệt ngữ xã hội</strong> là từ ngữ chỉ dùng trong một tầng lớp xã hội nhất định.</p>",
      ruleTitle: "Nguyên tắc sử dụng",
      ruleLabel: "Lưu ý giao tiếp",
      ruleHtml: "<p>Không nên lạm dụng từ địa phương và biệt ngữ xã hội trong giao tiếp chung; trong văn học, chúng được dùng để khắc họa tính cách nhân vật và màu sắc vùng miền.</p>",
      exampleProblem: "Tìm từ toàn dân tương ứng với các từ địa phương: <em>u/bầm, bắp, mô</em>.",
      exampleSteps: "Đối chiếu nghĩa phổ thông ở miền Bắc, Trung, Nam.",
      exampleResult: "u/bầm = mẹ; bắp = ngô; mô = đâu.",
      summaryItems: [
        "Từ địa phương gắn với không gian vùng miền.",
        "Biệt ngữ xã hội gắn với nhóm cộng đồng, nghề nghiệp hoặc lứa tuổi.",
      ],
    },
    exercises: [
      {
        questionType: "matching",
        difficulty: "easy",
        promptText: "Ghép từ địa phương với từ toàn dân tương ứng:",
        payload: {
          pairs: [
            { id: "d1", left_item: "Thơm (miền Nam)", right_item: "Dứa" },
            { id: "d2", left_item: "Mô (miền Trung)", right_item: "Đâu" },
            { id: "d3", left_item: "Heo (miền Nam)", right_item: "Lợn" },
          ],
        },
        hint: "Liên hệ tên gọi sự vật ở các vùng miền.",
        explanation: "Thơm = Dứa; Mô = Đâu; Heo = Lợn.",
      },
      {
        questionType: "single_choice",
        difficulty: "medium",
        promptText: "Tác dụng chính của việc sử dụng từ ngữ địa phương trong truyện ngắn là gì?",
        payload: {
          options: [
            { id: "a", text: "Làm cho người đọc khó hiểu hơn" },
            { id: "b", text: "Tô đậm màu sắc địa phương và tính cách nhân vật" },
            { id: "c", text: "Thay thế hoàn toàn từ toàn dân" },
            { id: "d", text: "Rút ngắn độ dài tác phẩm" },
          ],
          correct_option_id: "b",
        },
        hint: "Nghĩ về giá trị nghệ thuật trong văn bản tự sự.",
        explanation: "Trong tác phẩm văn học, từ địa phương giúp khắc họa sinh động bối cảnh vùng miền và nhân vật.",
      },
    ],
  });

  const g8LitCh2Ex = await createChapterWithLesson(sLitId, 8, 2, {
    bookCode: "ctst",
    chapterTitle: "Bài 3: Lời sông núi — Văn nghị luận",
    chapterDesc: "Đoạn văn diễn dịch, quy nạp, song song và câu ghép.",
    title: "Cách trình bày nội dung đoạn văn: Diễn dịch & Quy nạp",
    slug: "lop-8-ngu-van-dien-dich-quy-nap",
    summary: "Phân biệt đoạn văn diễn dịch, quy nạp và phối hợp trong bài văn nghị luận.",
    theory: {
      objectives: [
        "Nhận diện được câu chủ đề và vị trí của câu chủ đề trong đoạn văn.",
        "Viết được đoạn văn theo kiểu diễn dịch hoặc quy nạp.",
      ],
      conceptTitle: "Các kiểu tổ chức đoạn văn",
      conceptHtml:
        "<ul><li><strong>Đoạn văn diễn dịch:</strong> Câu chủ đề đứng ở <em>đầu đoạn</em>, các câu sau triển khai cụ thể.</li><li><strong>Đoạn văn quy nạp:</strong> Các câu đầu nêu ý cụ thể, câu chủ đề chốt ý đứng ở <em>cuối đoạn</em>.</li></ul>",
      ruleTitle: "Đoạn văn Song song & Phối hợp",
      ruleLabel: "Ghi nhớ",
      ruleHtml: "<p><strong>Song song:</strong> không có câu chủ đề, các câu ngang hàng nhau.<br/><strong>Phối hợp:</strong> có câu chủ đề ở cả đầu và cuối đoạn.</p>",
      exampleProblem: "Đoạn văn có câu đầu tiên nêu luận điểm chung, 4 câu sau đưa dẫn chứng làm rõ. Đây là đoạn văn kiểu gì?",
      exampleSteps: "Câu chủ đề nằm ở đầu đoạn, trình bày đi từ khái quát đến cụ thể.",
      exampleResult: "Đoạn văn trình bày theo cách Diễn dịch.",
      summaryItems: [
        "Đầu đoạn → Diễn dịch; Cuối đoạn → Quy nạp.",
        "Đoạn văn nghị luận nên có câu chủ đề rõ ràng.",
      ],
    },
    exercises: [
      {
        questionType: "single_choice",
        difficulty: "easy",
        promptText: "Trong đoạn văn quy nạp, câu chủ đề nằm ở vị trí nào?",
        payload: {
          options: [
            { id: "a", text: "Đầu đoạn văn" },
            { id: "b", text: "Giữa đoạn văn" },
            { id: "c", text: "Cuối đoạn văn" },
            { id: "d", text: "Không có câu chủ đề" },
          ],
          correct_option_id: "c",
        },
        hint: "'Quy nạp' nghĩa là gom các ý cụ thể về kết luận ở cuối.",
        explanation: "Đoạn văn quy nạp có câu chủ đề nằm ở cuối đoạn.",
      },
      {
        questionType: "fill_in_blank",
        difficulty: "medium",
        promptText: "Điền từ thích hợp vào chỗ trống:",
        payload: {
          template_text: "Đoạn văn có câu chủ đề đứng ở đầu đoạn gọi là đoạn văn {{blank_1}}.",
          answers: [{ blank_id: "blank_1", accepted_values: ["diễn dịch"] }],
        },
        hint: "Từ khái quát đầu đoạn suy diễn ra các ý sau.",
        explanation: "Đó là đoạn văn diễn dịch.",
      },
    ],
  });

  const g8EngCh1Ex = await createChapterWithLesson(sEngId, 8, 1, {
    bookCode: "kntt",
    chapterTitle: "Unit 1: Leisure Time",
    chapterDesc: "Verbs of liking/disliking + gerunds / to-infinitives.",
    title: "Grammar: Gerunds and To-infinitives",
    slug: "lop-8-tieng-anh-leisure-time-gerunds",
    summary: "Phân biệt nhóm động từ chỉ đi với V-ing (detest, fancy, adore) và nhóm đi được với cả V-ing lẫn to-V.",
    theory: {
      objectives: [
        "Use gerunds (V-ing) after fancy, detest, adore, enjoy, mind.",
        "Know verbs taking both V-ing and to-V (like, love, hate, prefer).",
      ],
      conceptTitle: "Verbs of Liking & Disliking",
      conceptHtml:
        "<p>Một số động từ chỉ đi với <strong>V-ing</strong>: <em>adore, fancy, enjoy, detest, mind</em>.<br/>Một số động từ đi được với cả <strong>V-ing</strong> và <strong>to V</strong>: <em>like, love, hate, prefer</em>.</p>",
      ruleTitle: "Common Patterns",
      ruleLabel: "Grammar",
      ruleHtml: "<p><code>be keen on / be fond of / be crazy about + V-ing</code></p>",
      exampleProblem: "Choose: \"Do you fancy (go) _______ to the cinema tonight?\"",
      exampleSteps: "'fancy' must be followed by a gerund (V-ing).",
      exampleResult: "Do you fancy going to the cinema tonight?",
      summaryItems: [
        "fancy / detest / mind / adore + V-ing.",
        "Giới từ (on, of, about, in) + V-ing.",
      ],
    },
    exercises: [
      {
        questionType: "single_choice",
        difficulty: "easy",
        promptText: "My cousin is crazy about _______ origami paper animals.",
        payload: {
          options: [
            { id: "a", text: "make" },
            { id: "b", text: "making" },
            { id: "c", text: "to make" },
            { id: "d", text: "made" },
          ],
          correct_option_id: "b",
        },
        hint: "Sau giới từ 'about' dùng dạng động từ nào?",
        explanation: "be crazy about + V-ing → making.",
      },
      {
        questionType: "fill_in_blank",
        difficulty: "medium",
        promptText: "Điền dạng đúng của động từ trong ngoặc:",
        payload: {
          template_text: "I detest {{blank_1}} (wait) in a long queue for tickets.",
          answers: [{ blank_id: "blank_1", accepted_values: ["waiting"] }],
        },
        hint: "detest + V-ing.",
        explanation: "detest luôn đi với danh động từ V-ing → waiting.",
      },
    ],
  });

  const g8EngCh2Ex = await createChapterWithLesson(sEngId, 8, 2, {
    bookCode: "kntt",
    chapterTitle: "Unit 2: Life in the Countryside",
    chapterDesc: "Comparative forms of adverbs.",
    title: "Grammar: Comparative Forms of Adverbs",
    slug: "lop-8-tieng-anh-comparative-adverbs",
    summary: "So sánh hơn của trạng từ ngắn, trạng từ dài và các trạng từ bất quy tắc.",
    theory: {
      objectives: [
        "Form comparative adverbs with -er and more.",
        "Use irregular adverbs: well → better, badly → worse, fast → faster.",
      ],
      conceptTitle: "Comparative Adverbs",
      conceptHtml:
        "<ul><li><strong>Trạng từ ngắn</strong> (fast, hard, early, late): <code>adv-er + than</code>.</li><li><strong>Trạng từ dài</strong> (slowly, carefully, beautifully): <code>more + adv + than</code>.</li></ul>",
      ruleTitle: "Irregular Comparative Adverbs",
      ruleLabel: "Important!",
      ruleHtml: "<p><code>well → better</code> | <code>badly → worse</code> | <code>far → farther/further</code></p>",
      exampleProblem: "Complete: \"Farmers work (hard) _______ during harvest time than usual.\"",
      exampleSteps: "'hard' is a short adverb → add '-er' → 'harder'.",
      exampleResult: "Farmers work harder during harvest time than usual.",
      summaryItems: [
        "Lưu ý 'hard' là trạng từ ngắn → harder (không dùng hardly).",
        "Trạng từ đuôi -ly dùng 'more ... than' (trừ early → earlier).",
      ],
    },
    exercises: [
      {
        questionType: "single_choice",
        difficulty: "medium",
        promptText: "In the countryside, people often live _______ than in big cities.",
        payload: {
          options: [
            { id: "a", text: "peacefully" },
            { id: "b", text: "more peaceful" },
            { id: "c", text: "more peacefully" },
            { id: "d", text: "most peacefully" },
          ],
          correct_option_id: "c",
        },
        hint: "Bổ nghĩa cho động từ 'live' cần trạng từ so sánh hơn.",
        explanation: "live + trạng từ; trạng từ dài 'peacefully' dùng 'more peacefully than'.",
      },
      {
        questionType: "ordering",
        difficulty: "medium",
        promptText: "Sắp xếp thành câu hoàn chỉnh:",
        payload: {
          items: [
            { id: "c1", text: "He drives" },
            { id: "c2", text: "more carefully" },
            { id: "c3", text: "than" },
            { id: "c4", text: "his brother." },
          ],
        },
        hint: "S + V + more + adv + than + O.",
        explanation: "Câu chuẩn: 'He drives more carefully than his brother.'",
      },
    ],
  });

  // =========================================================================
  // LỚP 9 — TOÁN (2 chương), NGỮ VĂN (2 chương), TIẾNG ANH (2 chương)
  // =========================================================================
  const g9MathCh1Ex = await createChapterWithLesson(sMathId, 9, 1, {
    bookCode: "kntt",
    chapterTitle: "Chương I: Phương trình và Hệ phương trình bậc nhất hai ẩn",
    chapterDesc: "Hệ hai phương trình bậc nhất hai ẩn và phương pháp thế, cộng đại số.",
    title: "Bài 2: Giải hệ hai phương trình bậc nhất hai ẩn",
    slug: "lop-9-toan-he-phuong-trinh-bac-nhat",
    summary: "Giải hệ phương trình bằng phương pháp thế và phương pháp cộng đại số.",
    theory: {
      objectives: [
        "Nhận biết nghiệm của hệ hai phương trình bậc nhất hai ẩn.",
        "Thành thạo phương pháp thế và phương pháp cộng đại số.",
      ],
      conceptTitle: "Hệ hai phương trình bậc nhất hai ẩn",
      conceptHtml:
        "<p>Hệ phương trình có dạng tổng quát:</p>",
      ruleTitle: "Dạng tổng quát & Cách giải",
      ruleLabel: "Công thức trọng tâm",
      ruleFormula: "\\begin{cases} ax + by = c \\\\ a'x + b'y = c' \\end{cases}",
      ruleHtml:
        "<p><strong>Phương pháp cộng đại số:</strong> Nhân hai vế với số thích hợp để hệ số của cùng một ẩn bằng nhau hoặc đối nhau, sau đó cộng hoặc trừ từng vế để khử bớt một ẩn.</p>",
      exampleProblem: "Giải hệ phương trình $\\begin{cases} x + y = 5 \\\\ x - y = 1 \\end{cases}$.",
      exampleSteps: "Cộng từng vế hai phương trình: $(x + y) + (x - y) = 5 + 1 \\implies 2x = 6 \\implies x = 3$.\nThay $x = 3$ vào phương trình đầu: $3 + y = 5 \\implies y = 2$.",
      exampleResult: "Hệ phương trình có nghiệm duy nhất $(x; y) = (3; 2)$.",
      summaryItems: [
        "Có thể kiểm tra nghiệm bằng cách thế lại vào cả hai phương trình.",
        "Chọn phương pháp thế nếu có ẩn hệ số bằng 1 hoặc -1.",
      ],
    },
    exercises: [
      {
        questionType: "single_choice",
        difficulty: "easy",
        promptText: "Cặp số nào sau đây là nghiệm của hệ phương trình $\\begin{cases} 2x + y = 7 \\\\ x - y = 2 \\end{cases}$?",
        payload: {
          options: [
            { id: "a", text: "$(2; 3)$" },
            { id: "b", text: "$(3; 1)$" },
            { id: "c", text: "$(4; -1)$" },
            { id: "d", text: "$(1; 5)$" },
          ],
          correct_option_id: "b",
        },
        hint: "Cộng hai phương trình: $3x = 9$.",
        explanation: "Cộng từng vế: $3x = 9 \\implies x = 3$, suy ra $y = 3 - 2 = 1$. Nghiệm là $(3; 1)$.",
      },
      {
        questionType: "fill_in_blank",
        difficulty: "medium",
        promptText: "Giải hệ phương trình $\\begin{cases} x + 2y = 8 \\\\ x - 2y = 0 \\end{cases}$:",
        payload: {
          template_text: "Nghiệm của hệ là $x =$ {{blank_1}} và $y =$ {{blank_2}}.",
          answers: [
            { blank_id: "blank_1", accepted_values: ["4"] },
            { blank_id: "blank_2", accepted_values: ["2"] },
          ],
        },
        hint: "Cộng hai phương trình ta được $2x = 8$.",
        explanation: "$2x = 8 \\implies x = 4$; suy ra $2y = 4 \\implies y = 2$.",
      },
    ],
  });

  const g9MathCh2Ex = await createChapterWithLesson(sMathId, 9, 2, {
    bookCode: "kntt",
    chapterTitle: "Chương III: Căn bậc hai và Căn bậc ba — Phương trình bậc hai",
    chapterDesc: "Biến đổi biểu thức chứa căn, công thức nghiệm phương trình bậc hai và định lí Viète.",
    title: "Bài 19: Phương trình bậc hai một ẩn & Công thức nghiệm",
    slug: "lop-9-toan-phuong-trinh-bac-hai-viete",
    summary: "Tính biệt thức Delta, giải phương trình bậc hai và áp dụng hệ thức Viète.",
    theory: {
      objectives: [
        "Tính đúng biệt thức $\\Delta = b^2 - 4ac$.",
        "Xác định số nghiệm và giải phương trình bậc hai $ax^2 + bx + c = 0\\ (a \\neq 0)$.",
        "Vận dụng hệ thức Viète tìm tổng và tích hai nghiệm.",
      ],
      conceptTitle: "Phương trình bậc hai & Biệt thức Delta",
      conceptHtml:
        "<p>Xét phương trình $ax^2 + bx + c = 0$ ($a \\neq 0$), biệt thức $\\Delta = b^2 - 4ac$ quyết định số nghiệm của phương trình.</p>",
      ruleTitle: "Công thức nghiệm & Hệ thức Viète",
      ruleLabel: "Công thức Toán 9",
      ruleFormula: "\\Delta = b^2 - 4ac \\quad | \\quad x_{1,2} = \\frac{-b \\pm \\sqrt{\\Delta}}{2a} \\quad | \\quad x_1 + x_2 = -\\frac{b}{a},\\ x_1 x_2 = \\frac{c}{a}",
      ruleHtml:
        "<ul><li>$\\Delta > 0$: có 2 nghiệm phân biệt.</li><li>$\\Delta = 0$: có nghiệm kép $x_1 = x_2 = -\\frac{b}{2a}$.</li><li>$\\Delta < 0$: vô nghiệm.</li></ul>",
      exampleProblem: "Giải phương trình $x^2 - 5x + 6 = 0$ và kiểm tra theo Viète.",
      exampleSteps: "Ta có $a = 1, b = -5, c = 6$.\n$\\Delta = (-5)^2 - 4\\cdot 1 \\cdot 6 = 25 - 24 = 1 > 0$.\n$x_1 = \\frac{5 + 1}{2} = 3$, $x_2 = \\frac{5 - 1}{2} = 2$.",
      exampleResult: "Phương trình có 2 nghiệm $x_1 = 3, x_2 = 2$ (thỏa mãn $x_1+x_2=5, x_1 x_2 = 6$).",
      summaryItems: [
        "Luôn kiểm tra điều kiện $a \\neq 0$ và dấu của $\\Delta$.",
        "Nhẩm nghiệm nhanh nếu $a + b + c = 0$ ($x_1 = 1, x_2 = c/a$) hoặc $a - b + c = 0$ ($x_1 = -1, x_2 = -c/a$).",
      ],
    },
    exercises: [
      {
        questionType: "single_choice",
        difficulty: "medium",
        promptText: "Biệt thức $\\Delta$ của phương trình $2x^2 - 3x - 5 = 0$ bằng bao nhiêu?",
        payload: {
          options: [
            { id: "a", text: "$-31$" },
            { id: "b", text: "$49$" },
            { id: "c", text: "$29$" },
            { id: "d", text: "$1$" },
          ],
          correct_option_id: "b",
        },
        hint: "$\\Delta = b^2 - 4ac$ với $a = 2, b = -3, c = -5$.",
        explanation: "$\\Delta = (-3)^2 - 4 \\cdot 2 \\cdot (-5) = 9 + 40 = 49$.",
      },
      {
        questionType: "fill_in_blank",
        difficulty: "hard",
        promptText: "Cho phương trình $x^2 - 7x + 10 = 0$ có hai nghiệm $x_1, x_2$. Theo hệ thức Viète, điền giá trị:",
        payload: {
          template_text: "Tổng $x_1 + x_2 =$ {{blank_1}} và tích $x_1 x_2 =$ {{blank_2}}.",
          answers: [
            { blank_id: "blank_1", accepted_values: ["7"] },
            { blank_id: "blank_2", accepted_values: ["10"] },
          ],
        },
        hint: "$x_1 + x_2 = -\\frac{b}{a}$ và $x_1 x_2 = \\frac{c}{a}$.",
        explanation: "Với $a=1, b=-7, c=10$: $x_1+x_2 = 7$ và $x_1 x_2 = 10$.",
      },
    ],
  });

  const g9LitCh1Ex = await createChapterWithLesson(sLitId, 9, 1, {
    bookCode: "kntt",
    chapterTitle: "Bài 1: Thế giới kì ảo — Truyện truyền kì",
    chapterDesc: "Điển tích, điển cố và một số yếu tố Hán Việt.",
    title: "Thực hành Tiếng Việt: Điển tích, Điển cố trong văn học",
    slug: "lop-9-ngu-van-dien-tich-dien-co",
    summary: "Hiểu khái niệm điển tích, điển cố và tác dụng hàm súc trong văn bản trung đại.",
    theory: {
      objectives: [
        "Nhận biết được điển tích, điển cố trong văn bản văn học.",
        "Hiểu giá trị hàm súc, gợi nhiều liên tưởng của điển tích, điển cố.",
      ],
      conceptTitle: "Điển tích, Điển cố là gì?",
      conceptHtml:
        "<p><strong>Điển tích, điển cố</strong> là câu chuyện trong sách xưa hoặc câu chữ có sẵn được dẫn lại một cách cô đọng trong tác phẩm văn học nhằm gợi ra một ý nghĩa sâu sắc.</p>",
      ruleTitle: "Lưu ý khi đọc hiểu",
      ruleLabel: "Kĩ năng Ngữ văn 9",
      ruleHtml: "<p>Cần đọc phần chú thích để nắm được nguồn gốc câu chuyện xưa, từ đó hiểu dụng ý nghệ thuật của tác giả.</p>",
      exampleProblem: "Giải thích ý nghĩa điển tích 'Tái ông thất mã' (ông lão ở biên ải mất ngựa).",
      exampleSteps: "Câu chuyện kể việc mất ngựa rồi lại được ngựa hay, con bị gãy chân nhưng nhờ đó thoát nạn chiến tranh.",
      exampleResult: "Khuyên con người bình tĩnh trước rủi ro, vì trong họa có thể có phúc và ngược lại.",
      summaryItems: [
        "Điển tích/điển cố giúp lời văn ngắn gọn mà hàm súc.",
        "Thường gặp nhiều trong Truyện Kiều, Chuyện người con gái Nam Xương.",
      ],
    },
    exercises: [
      {
        questionType: "single_choice",
        difficulty: "easy",
        promptText: "Tác dụng nổi bật của việc sử dụng điển tích, điển cố trong văn học trung đại là gì?",
        payload: {
          options: [
            { id: "a", text: "Làm cho lời văn dài dòng, rườm rà" },
            { id: "b", text: "Giúp diễn đạt hàm súc, cô đọng và giàu sức gợi" },
            { id: "c", text: "Loại bỏ hoàn toàn từ thuần Việt" },
            { id: "d", text: "Chỉ dùng để gây cười" },
          ],
          correct_option_id: "b",
        },
        hint: "Chỉ dùng vài chữ mà gợi cả một câu chuyện sâu sắc.",
        explanation: "Điển tích, điển cố tạo tính hàm súc, trang nhã và giàu liên tưởng.",
      },
      {
        questionType: "fill_in_blank",
        difficulty: "medium",
        promptText: "Hoàn thành khái niệm:",
        payload: {
          template_text: "Việc dẫn lại câu chuyện hoặc câu chữ trong sách xưa một cách cô đọng gọi là dùng {{blank_1}}.",
          answers: [{ blank_id: "blank_1", accepted_values: ["điển tích", "điển cố", "điển tích, điển cố"] }],
        },
        hint: "Tên bài học hôm nay.",
        explanation: "Đó là điển tích / điển cố.",
      },
    ],
  });

  const g9LitCh2Ex = await createChapterWithLesson(sLitId, 9, 2, {
    bookCode: "ctst",
    chapterTitle: "Bài 2: Những cung bậc tâm trạng — Thơ song thất lục bát & Lục bát",
    chapterDesc: "Cách dẫn trực tiếp, cách dẫn gián tiếp và sự phát triển của từ vựng.",
    title: "Thực hành Tiếng Việt: Cách dẫn trực tiếp & Cách dẫn gián tiếp",
    slug: "lop-9-ngu-van-dan-truc-tiep-gian-tiep",
    summary: "Phân biệt và chuyển đổi giữa lời dẫn trực tiếp và lời dẫn gián tiếp.",
    theory: {
      objectives: [
        "Nhận biết dấu hiệu hình thức của cách dẫn trực tiếp (dấu ngoặc kép).",
        "Biết chuyển từ lời dẫn trực tiếp sang lời dẫn gián tiếp chính xác.",
      ],
      conceptTitle: "Hai cách dẫn lời nói, ý nghĩ",
      conceptHtml:
        "<ul><li><strong>Dẫn trực tiếp:</strong> Nhắc lại nguyên văn lời nói hay ý nghĩ, đặt trong <code>\"...\"</code>.</li><li><strong>Dẫn gián tiếp:</strong> Thuật lại có điều chỉnh ngôi xưng và không đặt trong ngoặc kép.</li></ul>",
      ruleTitle: "Quy tắc chuyển đổi",
      ruleLabel: "Ngữ pháp",
      ruleHtml: "<p>Khi chuyển từ trực tiếp sang gián tiếp, cần bỏ dấu ngoặc kép, thêm từ <em>rằng / là</em> (nếu cần) và đổi đại từ xưng hô cho phù hợp.</p>",
      exampleProblem: "Chuyển sang dẫn gián tiếp: Nam nói: \"Ngày mai tớ sẽ đi thư viện.\"",
      exampleSteps: "Bỏ dấu ngoặc kép, đổi 'tớ' thành 'cậu ấy' hoặc 'mình', thêm từ 'rằng'.",
      exampleResult: "Nam nói rằng ngày hôm sau cậu ấy sẽ đi thư viện.",
      summaryItems: [
        "Trực tiếp = nguyên văn + dấu ngoặc kép.",
        "Gián tiếp = thuật lại ý + điều chỉnh ngôi xưng.",
      ],
    },
    exercises: [
      {
        questionType: "single_choice",
        difficulty: "easy",
        promptText: "Dấu hiệu hình thức dễ nhận biết nhất của lời dẫn trực tiếp là gì?",
        payload: {
          options: [
            { id: "a", text: "Đặt trong dấu ngoặc đơn" },
            { id: "b", text: "Đặt trong dấu ngoặc kép" },
            { id: "c", text: "Luôn có từ 'rằng'" },
            { id: "d", text: "Không có dấu câu" },
          ],
          correct_option_id: "b",
        },
        hint: "Quan sát câu trích nguyên văn.",
        explanation: "Lời dẫn trực tiếp luôn nhắc lại nguyên văn và đặt trong dấu ngoặc kép.",
      },
      {
        questionType: "matching",
        difficulty: "medium",
        promptText: "Ghép ví dụ với cách dẫn phù hợp:",
        payload: {
          pairs: [
            { id: "q1", left_item: "Bác Hồ nói: \"Không có gì quý hơn độc lập, tự do.\"", right_item: "Dẫn trực tiếp" },
            { id: "q2", left_item: "Cô giáo dặn chúng em phải ôn bài thật kĩ.", right_item: "Dẫn gián tiếp" },
          ],
        },
        hint: "Kiểm tra xem có trích nguyên văn trong ngoặc kép không.",
        explanation: "Câu 1 trích nguyên văn trong ngoặc kép → trực tiếp; câu 2 thuật lại → gián tiếp.",
      },
    ],
  });

  const g9EngCh1Ex = await createChapterWithLesson(sEngId, 9, 1, {
    bookCode: "kntt",
    chapterTitle: "Unit 1: Local Community",
    chapterDesc: "Question words before to-infinitives & Phrasal verbs.",
    title: "Grammar: Question Words + To-infinitives & Phrasal Verbs",
    slug: "lop-9-tieng-anh-local-community",
    summary: "Cấu trúc Wh-word + to-V (what to do, where to go) và cụm động từ thông dụng (pass down, look around, find out).",
    theory: {
      objectives: [
        "Use question words (who, what, where, when, how) before to-infinitives.",
        "Understand and use common phrasal verbs in context.",
      ],
      conceptTitle: "Wh-word + to-infinitive",
      conceptHtml:
        "<p>Ta dùng <code>what / where / when / how / who + to-V</code> sau các động từ như <em>ask, wonder, know, decide, tell, show</em> để diễn đạt câu hỏi gián tiếp ngắn gọn.</p>",
      ruleTitle: "Common Phrasal Verbs",
      ruleLabel: "Vocabulary",
      ruleHtml: "<p><code>pass down</code> (truyền lại) | <code>find out</code> (tìm ra thông tin) | <code>cut down on</code> (cắt giảm) | <code>get on with</code> (hòa thuận với)</p>",
      exampleProblem: "Rewrite: \"I don't know what I should buy for my mom.\"",
      exampleSteps: "Replace 'I should buy' with 'to buy'.",
      exampleResult: "I don't know what to buy for my mom.",
      summaryItems: [
        "Không dùng 'why + to-V'.",
        "Cụm động từ có nghĩa mới khác với động từ gốc.",
      ],
    },
    exercises: [
      {
        questionType: "single_choice",
        difficulty: "medium",
        promptText: "The artisan decided to _______ the traditional pottery craft to his children.",
        payload: {
          options: [
            { id: "a", text: "pass down" },
            { id: "b", text: "turn off" },
            { id: "c", text: "look up" },
            { id: "d", text: "give up" },
          ],
          correct_option_id: "a",
        },
        hint: "Nghĩa là 'truyền lại' nghề truyền thống cho thế hệ sau.",
        explanation: "'pass down' nghĩa là truyền lại (cho thế hệ sau).",
      },
      {
        questionType: "fill_in_blank",
        difficulty: "easy",
        promptText: "Hoàn thành câu với từ để hỏi + to-V:",
        payload: {
          template_text: "Could you tell me {{blank_1}} to get to the nearest bus station?",
          answers: [{ blank_id: "blank_1", accepted_values: ["how"] }],
        },
        hint: "Hỏi cách đi đến trạm xe buýt (how).",
        explanation: "how to get to... = cách đi đến...",
      },
    ],
  });

  const g9EngCh2Ex = await createChapterWithLesson(sEngId, 9, 2, {
    bookCode: "kntt",
    chapterTitle: "Unit 3: Healthy Living for Teens",
    chapterDesc: "Modal verbs in first conditional sentences.",
    title: "Grammar: First Conditional with Modal Verbs",
    slug: "lop-9-tieng-anh-first-conditional-modals",
    summary: "Câu điều kiện loại 1 kết hợp động từ khuyết thiếu (can, may, might, should, must).",
    theory: {
      objectives: [
        "Use modal verbs (should, must, can, might) in the main clause of First Conditionals.",
        "Give advice and warnings about teenage health and study habits.",
      ],
      conceptTitle: "First Conditional + Modals",
      conceptHtml:
        "<p>Thay vì chỉ dùng <code>will</code> ở mệnh đề chính, ta có thể dùng <code>can / may / might / should / must</code> để diễn tả khả năng, lời khuyên hoặc sự cần thiết.</p>",
      ruleTitle: "Sentence Structure",
      ruleLabel: "Grammar Formula",
      ruleFormula: "\\text{If } + \\text{S} + \\text{V (Present Simple)},\\ \\text{S} + \\text{should / must / can / might} + \\text{V-inf}",
      ruleHtml: "<p>Mệnh đề <code>If</code> luôn chia ở thì Hiện tại đơn.</p>",
      exampleProblem: "Complete: \"If you want to stay healthy, you (should/eat) _______ more vegetables.\"",
      exampleSteps: "Present Simple in if-clause ('want'); advice in main clause → 'should eat'.",
      exampleResult: "If you want to stay healthy, you should eat more vegetables.",
      summaryItems: [
        "If + Present Simple, S + modal + V-inf.",
        "Chọn modal verb phù hợp nghĩa: lời khuyên (should), bắt buộc (must), khả năng (can/might).",
      ],
    },
    exercises: [
      {
        questionType: "single_choice",
        difficulty: "medium",
        promptText: "If you _______ enough sleep every night, you can concentrate better in class.",
        payload: {
          options: [
            { id: "a", text: "get" },
            { id: "b", text: "got" },
            { id: "c", text: "will get" },
            { id: "d", text: "getting" },
          ],
          correct_option_id: "a",
        },
        hint: "Mệnh đề If trong câu điều kiện loại 1 chia thì gì?",
        explanation: "Mệnh đề If chia thì Hiện tại đơn → 'get'.",
      },
      {
        questionType: "ordering",
        difficulty: "medium",
        promptText: "Sắp xếp thành câu điều kiện loại 1 hoàn chỉnh:",
        payload: {
          items: [
            { id: "f1", text: "If she" },
            { id: "f2", text: "studies hard," },
            { id: "f3", text: "she might" },
            { id: "f4", text: "win the scholarship." },
          ],
        },
        hint: "Mệnh đề If đứng trước, mệnh đề chính dùng 'might'.",
        explanation: "If she studies hard, she might win the scholarship.",
      },
    ],
  });

  // =========================================================================
  // EXAMS (Ít nhất 3 đề thi mẫu: 15p, 45p, semester cho mỗi môn ở Lớp 6–9)
  // =========================================================================
  const makeInlineSampleQuestions = (
    subjectCode: "math" | "vietnamese" | "english",
    grade: number,
    examType: "15p" | "45p" | "semester"
  ) => {
    const tag = `${grade}-${subjectCode}-${examType}`;
    if (subjectCode === "math") {
      return [
        {
          id: `inl-${tag}-1`,
          questionType: "single_choice",
          difficulty: "easy",
          prompt: {
            text:
              grade === 6
                ? "Kết quả của phép tính $3^2 + 4^2$ là bao nhiêu?"
                : grade === 7
                  ? "Giá trị của $\\left(\\frac{1}{2}\\right)^3$ bằng:"
                  : grade === 8
                    ? "Khai triển $(x + 1)^2$ ta được:"
                    : "Điều kiện xác định của $\\sqrt{x - 2}$ là:",
          },
          payload:
            grade === 6
              ? {
                  options: [
                    { id: "a", text: "$14$" },
                    { id: "b", text: "$25$" },
                    { id: "c", text: "$49$" },
                    { id: "d", text: "$12$" },
                  ],
                  correct_option_id: "b",
                }
              : grade === 7
                ? {
                    options: [
                      { id: "a", text: "$\\frac{1}{6}$" },
                      { id: "b", text: "$\\frac{3}{2}$" },
                      { id: "c", text: "$\\frac{1}{8}$" },
                      { id: "d", text: "$\\frac{1}{4}$" },
                    ],
                    correct_option_id: "c",
                  }
                : grade === 8
                  ? {
                      options: [
                        { id: "a", text: "$x^2 + 1$" },
                        { id: "b", text: "$x^2 + 2x + 1$" },
                        { id: "c", text: "$x^2 - 2x + 1$" },
                        { id: "d", text: "$2x + 1$" },
                      ],
                      correct_option_id: "b",
                    }
                  : {
                      options: [
                        { id: "a", text: "$x > 2$" },
                        { id: "b", text: "$x \\ge 2$" },
                        { id: "c", text: "$x \\le 2$" },
                        { id: "d", text: "$x \\neq 2$" },
                      ],
                      correct_option_id: "b",
                    },
          hint: "Vận dụng công thức cơ bản trong sách giáo khoa.",
          explanation:
            grade === 6
              ? "$3^2 + 4^2 = 9 + 16 = 25$."
              : grade === 7
                ? "$\\left(\\frac{1}{2}\\right)^3 = \\frac{1^3}{2^3} = \\frac{1}{8}$."
                : grade === 8
                  ? "Theo hằng đẳng thức: $(x + 1)^2 = x^2 + 2x + 1$."
                  : "$\\sqrt{A}$ xác định khi $A \\ge 0 \\iff x - 2 \\ge 0 \\iff x \\ge 2$.",
          gameCompatible: true,
          orderIndex: 10,
        },
        {
          id: `inl-${tag}-2`,
          questionType: "fill_in_blank",
          difficulty: "medium",
          prompt: {
            text:
              grade === 6
                ? "Tìm số tự nhiên $x$ biết $2x + 4 = 14$:"
                : grade === 7
                  ? "Tìm $x$ biết $x + \\frac{1}{3} = \\frac{5}{3}$:"
                  : grade === 8
                    ? "Tính giá trị của $25^2 - 15^2$:"
                    : "Tìm nghiệm dương của phương trình $x^2 - 9 = 0$:",
          },
          payload: {
            template_text: "Giá trị cần tìm là {{blank_1}}.",
            answers: [
              {
                blank_id: "blank_1",
                accepted_values:
                  grade === 6
                    ? ["5"]
                    : grade === 7
                      ? ["4/3"]
                      : grade === 8
                        ? ["400"]
                        : ["3"],
              },
            ],
          },
          hint: "Thực hiện biến đổi từng bước cẩn thận.",
          explanation:
            grade === 6
              ? "$2x = 10 \\implies x = 5$."
              : grade === 7
                ? "$x = \\frac{5}{3} - \\frac{1}{3} = \\frac{4}{3}$ (`4/3`)."
                : grade === 8
                  ? "$25^2 - 15^2 = (25 - 15)(25 + 15) = 10 \\cdot 40 = 400$."
                  : "$x^2 = 9 \\implies x = 3$ hoặc $x = -3$. Nghiệm dương là 3.",
          gameCompatible: true,
          orderIndex: 11,
        },
      ];
    }

    if (subjectCode === "vietnamese") {
      return [
        {
          id: `inl-${tag}-1`,
          questionType: "single_choice",
          difficulty: "easy",
          prompt: {
            text: `Câu hỏi đọc hiểu Ngữ văn Lớp ${grade}: Biện pháp tu từ nào dùng sự vật, hiện tượng này để gọi tên sự vật, hiện tượng khác dựa trên nét tương đồng?`,
          },
          payload: {
            options: [
              { id: "a", text: "Ẩn dụ" },
              { id: "b", text: "Hoán dụ" },
              { id: "c", text: "Điệp ngữ" },
              { id: "d", text: "Liệt kê" },
            ],
            correct_option_id: "a",
          },
          hint: "Tương đồng → Ẩn dụ; Tương cận → Hoán dụ.",
          explanation: "Ẩn dụ dựa trên quan hệ tương đồng giữa hai sự vật, hiện tượng.",
          gameCompatible: true,
          orderIndex: 10,
        },
        {
          id: `inl-${tag}-2`,
          questionType: "fill_in_blank",
          difficulty: "medium",
          prompt: { text: "Điền từ khóa Ngữ văn thích hợp:" },
          payload: {
            template_text:
              "Biện pháp gọi tên sự vật này bằng tên sự vật khác có quan hệ gần gũi (tương cận) gọi là {{blank_1}}.",
            answers: [{ blank_id: "blank_1", accepted_values: ["hoán dụ"] }],
          },
          hint: "Phân biệt với ẩn dụ.",
          explanation: "Quan hệ tương cận (gần gũi) là đặc trưng của phép hoán dụ.",
          gameCompatible: true,
          orderIndex: 11,
        },
      ];
    }

    return [
      {
        id: `inl-${tag}-1`,
        questionType: "single_choice",
        difficulty: "easy",
        prompt: {
          text:
            grade === 6
              ? "My brother _______ his homework at 8 p.m. every evening."
              : grade === 7
                ? "She enjoys _______ English songs in her free time."
                : grade === 8
                  ? "This river is _______ than the one in my hometown."
                  : "If it rains tomorrow, we _______ stay at home.",
        },
        payload:
          grade === 6
            ? {
                options: [
                  { id: "a", text: "do" },
                  { id: "b", text: "does" },
                  { id: "c", text: "doing" },
                  { id: "d", text: "did" },
                ],
                correct_option_id: "b",
              }
            : grade === 7
              ? {
                  options: [
                    { id: "a", text: "sing" },
                    { id: "b", text: "to sing" },
                    { id: "c", text: "singing" },
                    { id: "d", text: "sang" },
                  ],
                  correct_option_id: "c",
                }
              : grade === 8
                ? {
                    options: [
                      { id: "a", text: "long" },
                      { id: "b", text: "longer" },
                      { id: "c", text: "more long" },
                      { id: "d", text: "longest" },
                    ],
                    correct_option_id: "b",
                  }
                : {
                    options: [
                      { id: "a", text: "will" },
                      { id: "b", text: "would" },
                      { id: "c", text: "did" },
                      { id: "d", text: "were" },
                    ],
                    correct_option_id: "a",
                  },
        hint: "Chú ý thì và cấu trúc câu.",
        explanation:
          grade === 6
            ? "'My brother' số ít, Present Simple → does."
            : grade === 7
              ? "enjoy + V-ing → singing."
              : grade === 8
                ? "So sánh hơn tính từ ngắn 'long' → longer."
                : "Câu điều kiện loại 1 dùng 'will' ở mệnh đề chính.",
        gameCompatible: true,
        orderIndex: 10,
      },
      {
        id: `inl-${tag}-2`,
        questionType: "fill_in_blank",
        difficulty: "medium",
        prompt: { text: "Complete the sentence with the correct preposition:" },
        payload: {
          template_text: "We are very interested {{blank_1}} learning science.",
          answers: [{ blank_id: "blank_1", accepted_values: ["in"] }],
        },
        hint: "be interested ___ ...",
        explanation: "Cấu trúc chuẩn là 'be interested in + V-ing / N'.",
        gameCompatible: true,
        orderIndex: 11,
      },
    ];
  };

  const bankByGradeSubject: Record<string, string[]> = {
    "6-math": [...g6MathCh1Ex, ...g6MathCh2Ex],
    "6-vietnamese": [...g6LitCh1Ex, ...g6LitCh2Ex],
    "6-english": [...g6EngCh1Ex, ...g6EngCh2Ex],
    "7-math": ctx.existingS7Math1ExIds,
    "7-vietnamese": g7LitCh2Ex,
    "7-english": g7EngCh2Ex,
    "8-math": [...g8MathCh1Ex, ...g8MathCh2Ex],
    "8-vietnamese": [...g8LitCh1Ex, ...g8LitCh2Ex],
    "8-english": [...g8EngCh1Ex, ...g8EngCh2Ex],
    "9-math": [...g9MathCh1Ex, ...g9MathCh2Ex],
    "9-vietnamese": [...g9LitCh1Ex, ...g9LitCh2Ex],
    "9-english": [...g9EngCh1Ex, ...g9EngCh2Ex],
  };

  const subjectsMeta = [
    { code: "math" as const, id: sMathId, label: "Toán" },
    { code: "vietnamese" as const, id: sLitId, label: "Ngữ văn" },
    { code: "english" as const, id: sEngId, label: "Tiếng Anh" },
  ];

  let firstGrade7MathExamId = "";
  let secondGrade7MathExamId = "";

  for (const grade of [6, 7, 8, 9]) {
    for (const subj of subjectsMeta) {
      const bankIds = bankByGradeSubject[`${grade}-${subj.code}`] || [];

      const examConfigs: {
        examType: "15p" | "45p" | "semester";
        title: string;
        scope: string;
        duration: number;
      }[] = [
        {
          examType: "15p",
          title: `Đề kiểm tra 15 phút ${subj.label} Lớp ${grade} - Đề số 1`,
          scope: "Chương 1",
          duration: 15,
        },
        {
          examType: "45p",
          title: `Đề kiểm tra 1 tiết học kì 1 ${subj.label} Lớp ${grade} - Đề số 1`,
          scope: "Chương 1, 2",
          duration: 45,
        },
        {
          examType: "45p",
          title: `Đề kiểm tra 1 tiết học kì 2 ${subj.label} Lớp ${grade} - Đề số 2`,
          scope: "Chương 2, 3",
          duration: 45,
        },
        {
          examType: "semester",
          title: `Đề kiểm tra Học kì I môn ${subj.label} Lớp ${grade} - Đề chuẩn GDPT 2018`,
          scope: "Tổng hợp Học kì I",
          duration: subj.code === "vietnamese" ? 90 : 60,
        },
      ];

      for (let i = 0; i < examConfigs.length; i++) {
        const cfg = examConfigs[i];
        const created = await prisma.exam.create({
          data: {
            subjectId: subj.id,
            grade,
            examType: cfg.examType,
            title: cfg.title,
            chapterScope: cfg.scope,
            durationMinutes: cfg.duration,
            questionIds: JSON.stringify(
              cfg.examType === "15p" ? bankIds.slice(0, 2) : bankIds
            ),
            exercises: JSON.stringify(
              makeInlineSampleQuestions(subj.code, grade, cfg.examType)
            ),
            status: "published",
            publishedAt: new Date(),
            createdById: teacherId,
          },
        });

        if (grade === 7 && subj.code === "math") {
          if (i === 0) firstGrade7MathExamId = created.id;
          if (i === 1) secondGrade7MathExamId = created.id;
        }
      }
    }
  }

  // Seed one completed exam attempt for demo Student 2 (Minh Khôi - Lớp 7)
  // so /cap-2/de-thi shows both completed (green check + Làm đề tương tự) & pending exams!
  if (firstGrade7MathExamId) {
    await prisma.examAttempt.create({
      data: {
        userId: student2Id,
        examId: firstGrade7MathExamId,
        score: 85,
        correctCount: 3,
        totalQuestions: 4,
        durationSeconds: 540,
        answersDetail: JSON.stringify([]),
      },
    });
  }
  if (secondGrade7MathExamId) {
    await prisma.examAttempt.create({
      data: {
        userId: student2Id,
        examId: secondGrade7MathExamId,
        score: 90,
        correctCount: 6,
        totalQuestions: 7,
        durationSeconds: 1620,
        answersDetail: JSON.stringify([]),
      },
    });
  }
}
