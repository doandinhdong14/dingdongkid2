import assert from "node:assert/strict";
import {
  gradeSingleExercise,
  inlineExerciseToRaw,
  toStudentExerciseDTO,
} from "../src/lib/grading";
import { PrismaClient } from "@prisma/client";

console.log("1. Testing all 5 Exercise Formats in Grading Engine...");

// 1. single_choice
const sc = {
  id: "ex-1",
  questionType: "single_choice",
  difficulty: "easy",
  prompt: JSON.stringify({ text: "3 x 4 = ?" }),
  payload: JSON.stringify({
    options: [
      { id: "a", text: "9" },
      { id: "b", text: "12" },
    ],
    correct_option_id: "b",
  }),
  hint: "",
  explanation: "3 x 4 = 12",
  audioUrl: null,
  imageUrl: null,
  gameCompatible: true,
  orderIndex: 1,
};
const safeSc = toStudentExerciseDTO(sc);
assert.equal((safeSc.payload as Record<string, unknown>).correct_option_id, undefined, "Correct option must be stripped from student DTO");
assert.equal(gradeSingleExercise(sc, { optionId: "b" }).isCorrect, true);
assert.equal(gradeSingleExercise(sc, { optionId: "a" }).isCorrect, false);

// 2. multiple_choice
const mc = {
  id: "ex-2",
  questionType: "multiple_choice",
  difficulty: "medium",
  prompt: JSON.stringify({ text: "Select all = 18" }),
  payload: JSON.stringify({
    options: [
      { id: "a", text: "3 x 6" },
      { id: "b", text: "3 x 5" },
      { id: "c", text: "6 x 3" },
    ],
    correct_option_ids: ["a", "c"],
  }),
  hint: "",
  explanation: "3x6 and 6x3",
  audioUrl: null,
  imageUrl: null,
  gameCompatible: false,
  orderIndex: 2,
};
assert.equal(gradeSingleExercise(mc, { optionIds: ["c", "a"] }).isCorrect, true);
assert.equal(gradeSingleExercise(mc, { optionIds: ["a"] }).isCorrect, false);

// 3. fill_in_blank
const fib = {
  id: "ex-3",
  questionType: "fill_in_blank",
  difficulty: "easy",
  prompt: JSON.stringify({ text: "Fill blanks" }),
  payload: JSON.stringify({
    template_text: "3 x 8 = {{blank_1}} and {{blank_2}}",
    answers: [
      { blank_id: "blank_1", accepted_values: ["24"] },
      { blank_id: "blank_2", accepted_values: ["2,5", "2.5"] },
    ],
  }),
  hint: "",
  explanation: "24 and 2,5",
  audioUrl: null,
  imageUrl: null,
  gameCompatible: true,
  orderIndex: 3,
};
assert.equal(
  gradeSingleExercise(fib, { blanks: { blank_1: " 24 ", blank_2: "2.5" } }).isCorrect,
  true
);
assert.equal(
  gradeSingleExercise(fib, { blanks: { blank_1: "25", blank_2: "2.5" } }).isCorrect,
  false
);

// 4. matching
const mat = {
  id: "ex-4",
  questionType: "matching",
  difficulty: "medium",
  prompt: JSON.stringify({ text: "Match pairs" }),
  payload: JSON.stringify({
    pairs: [
      { id: "p1", left_item: "A", right_item: "1" },
      { id: "p2", left_item: "B", right_item: "2" },
    ],
  }),
  hint: "",
  explanation: "A-1, B-2",
  audioUrl: null,
  imageUrl: null,
  gameCompatible: true,
  orderIndex: 4,
};
assert.equal(
  gradeSingleExercise(mat, { matches: { p1: "p1", p2: "p2" } }).isCorrect,
  true
);
assert.equal(
  gradeSingleExercise(mat, { matches: { p1: "p2", p2: "p1" } }).isCorrect,
  false
);

// 5. ordering
const ord = {
  id: "ex-5",
  questionType: "ordering",
  difficulty: "hard",
  prompt: JSON.stringify({ text: "Order ascending" }),
  payload: JSON.stringify({
    items: [
      { id: "o1", text: "1" },
      { id: "o2", text: "2" },
      { id: "o3", text: "3" },
    ],
  }),
  hint: "",
  explanation: "1 < 2 < 3",
  audioUrl: null,
  imageUrl: null,
  gameCompatible: true,
  orderIndex: 5,
};
const safeOrd = toStudentExerciseDTO(ord);
const renderedIds = ((safeOrd.payload as { items: { id: string }[] }).items).map((i) => i.id);
assert.notDeepEqual(renderedIds, ["o1", "o2", "o3"], "Ordering items should be shuffled for students");
assert.equal(
  gradeSingleExercise(ord, { orderedIds: ["o1", "o2", "o3"] }).isCorrect,
  true
);
assert.equal(
  gradeSingleExercise(ord, { orderedIds: ["o3", "o2", "o1"] }).isCorrect,
  false
);

console.log("All 5 exercise format grading & sanitization checks PASSED!");

// 6. Inline Exam Question normalization + grading
const rawInline = inlineExerciseToRaw({
  id: "inl-test-1",
  questionType: "single_choice",
  difficulty: "medium",
  prompt: { text: "$2^3 = ?$" },
  payload: {
    options: [
      { id: "a", text: "6" },
      { id: "b", text: "8" },
    ],
    correct_option_id: "b",
  },
  hint: "",
  explanation: "2^3 = 8",
  gameCompatible: true,
  orderIndex: 1,
});
const safeInline = toStudentExerciseDTO(rawInline);
assert.equal((safeInline.payload as Record<string, unknown>).correct_option_id, undefined);
assert.equal(gradeSingleExercise(rawInline, { optionId: "b" }).isCorrect, true);
console.log("2. Inline Exam question sanitization & grading PASSED!");

// 7. Verify Cấp 2 seeded DB counts (Grades 6-9, Math / Literature / English, Exams)
async function checkDb() {
  const prisma = new PrismaClient();
  try {
    const subjects = await prisma.subject.findMany({
      where: { educationLevel: "secondary" },
      include: {
        chapters: {
          include: {
            lessons: { where: { status: "published" } },
          },
        },
        exams: { where: { status: "published" } },
      },
    });
    assert.equal(subjects.length, 3, "Expected 3 secondary subjects");
    for (const sub of subjects) {
      assert.ok(sub.chapters.length >= 2, `Subject ${sub.code} must have >= 2 chapters`);
      assert.ok(sub.exams.length >= 3, `Subject ${sub.code} must have >= 3 published exams`);
      for (const grade of [6, 7, 8, 9]) {
        const gradeExams = sub.exams.filter((e) => e.grade === grade);
        assert.ok(
          gradeExams.length >= 3,
          `Subject ${sub.code} Grade ${grade} must have >= 3 exams, got ${gradeExams.length}`
        );
      }
    }
    console.log(
      "3. Seeded Cấp 2 DB verification PASSED:",
      subjects.map((s) => ({
        code: s.code,
        chapters: s.chapters.length,
        publishedLessons: s.chapters.flatMap((c) => c.lessons).length,
        publishedExams: s.exams.length,
      }))
    );
  } finally {
    await prisma.$disconnect();
  }
}

void checkDb();
