import { prisma } from "./prisma";
import { safeJsonParse } from "./json";
import { inlineExerciseToRaw, type RawExerciseLike } from "./grading";
import type { AdminExerciseDTO } from "@/types/curriculum";

/**
 * Resolves all exercises attached to an Exam:
 * 1) Exercises referenced by ID in `questionIds` (from the Exercise bank)
 * 2) Inline exercises stored in `exam.exercises`
 */
export async function resolveExamRawExercises(exam: {
  questionIds: unknown;
  exercises: unknown;
}): Promise<RawExerciseLike[]> {
  const qIds = safeJsonParse<string[]>(exam.questionIds, []);
  const inline = safeJsonParse<AdminExerciseDTO[]>(exam.exercises, []);

  let bankExercises: RawExerciseLike[] = [];
  if (qIds.length > 0) {
    const rows = await prisma.exercise.findMany({
      where: { id: { in: qIds } },
    });
    const map = new Map(rows.map((r) => [r.id, r]));
    bankExercises = qIds
      .map((id) => map.get(id))
      .filter((r): r is NonNullable<typeof r> => Boolean(r));
  }

  const inlineRaw = inline.map((ex, idx) =>
    inlineExerciseToRaw(ex, bankExercises.length + idx + 1)
  );

  return [...bankExercises, ...inlineRaw];
}

export function countExamQuestions(exam: {
  questionIds: unknown;
  exercises: unknown;
}): number {
  const qIds = safeJsonParse<string[]>(exam.questionIds, []);
  const inline = safeJsonParse<unknown[]>(exam.exercises, []);
  return qIds.length + inline.length;
}
