import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { resolveExamRawExercises } from "@/lib/exam";
import { gradeSingleExercise } from "@/lib/grading";
import type { DifficultyLevel, StudentAnswerValue } from "@/types/curriculum";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ examId: string }> }
) {
  try {
    const { examId } = await context.params;
    const currentUser = await getCurrentUser();
    const body = await req.json();
    const answers = (body.answers ?? {}) as Record<string, StudentAnswerValue>;
    const durationSeconds = Math.max(0, Number(body.durationSeconds ?? 0));

    const exam = await prisma.exam.findUnique({
      where: { id: examId },
    });

    if (!exam) {
      return NextResponse.json(
        { error: "Không tìm thấy đề thi." },
        { status: 404 }
      );
    }

    const rawQuestions = await resolveExamRawExercises(exam);
    const results = rawQuestions.map((q) =>
      gradeSingleExercise(q, answers[q.id])
    );

    const totalQuestions = results.length;
    const correctCount = results.filter((r) => r.isCorrect).length;
    const score =
      totalQuestions > 0
        ? Math.round((correctCount / totalQuestions) * 100)
        : 100;
    const scale10Score =
      totalQuestions > 0
        ? Math.round((correctCount / totalQuestions) * 100) / 10
        : 10;

    const byDifficulty: Record<
      DifficultyLevel,
      { total: number; correct: number }
    > = {
      easy: { total: 0, correct: 0 },
      medium: { total: 0, correct: 0 },
      hard: { total: 0, correct: 0 },
    };

    for (const r of results) {
      byDifficulty[r.difficulty].total += 1;
      if (r.isCorrect) byDifficulty[r.difficulty].correct += 1;
    }

    const starsEarned = Math.max(2, Math.round(score / 15));

    if (currentUser) {
      await prisma.examAttempt.create({
        data: {
          userId: currentUser.id,
          examId: exam.id,
          score,
          correctCount,
          totalQuestions,
          durationSeconds,
          answersDetail: JSON.stringify(results),
        },
      });

      await prisma.user.update({
        where: { id: currentUser.id },
        data: { stars: { increment: starsEarned } },
      });
    }

    return NextResponse.json({
      score,
      scale10Score,
      correctCount,
      totalQuestions,
      durationSeconds,
      starsEarned,
      byDifficulty,
      results,
      guest: !currentUser,
    });
  } catch (err) {
    console.error("Submit exam error:", err);
    return NextResponse.json(
      { error: "Lỗi nộp bài thi." },
      { status: 500 }
    );
  }
}
