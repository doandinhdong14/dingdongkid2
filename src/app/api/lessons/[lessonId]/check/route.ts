import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { gradeSingleExercise } from "@/lib/grading";
import type { StudentAnswerValue } from "@/types/curriculum";

/**
 * Checks a single question immediately (used in Cấp 1 instant feedback
 * and Cấp 2 Practice Mode).
 */
export async function POST(
  req: NextRequest,
  context: { params: Promise<{ lessonId: string }> }
) {
  try {
    const { lessonId } = await context.params;
    const body = await req.json();
    const exerciseId = String(body.exerciseId || "");
    const answer = body.answer as StudentAnswerValue | null | undefined;

    const exercise = await prisma.exercise.findFirst({
      where: { id: exerciseId, lessonId },
    });

    if (!exercise) {
      return NextResponse.json(
        { error: "Không tìm thấy câu hỏi." },
        { status: 404 }
      );
    }

    const result = gradeSingleExercise(exercise, answer);
    return NextResponse.json({ result });
  } catch (err) {
    console.error("Check single exercise error:", err);
    return NextResponse.json(
      { error: "Lỗi chấm câu hỏi." },
      { status: 500 }
    );
  }
}
