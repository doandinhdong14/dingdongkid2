import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { gradeSingleExercise } from "@/lib/grading";
import type { DifficultyLevel, StudentAnswerValue } from "@/types/curriculum";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ lessonId: string }> }
) {
  try {
    const { lessonId } = await context.params;
    const currentUser = await getCurrentUser();
    const body = await req.json();
    const answers = (body.answers ?? {}) as Record<string, StudentAnswerValue>;
    const durationSeconds = Math.max(0, Number(body.durationSeconds ?? 0));

    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        exercises: {
          orderBy: { orderIndex: "asc" },
        },
      },
    });

    if (!lesson) {
      return NextResponse.json({ error: "Không tìm thấy bài học." }, { status: 404 });
    }

    const results = lesson.exercises.map((ex) =>
      gradeSingleExercise(ex, answers[ex.id])
    );

    const totalQuestions = results.length;
    const correctCount = results.filter((r) => r.isCorrect).length;
    const score =
      totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 100;

    // Difficulty breakdown for Cấp 2 analytics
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

    const starsEarned = Math.max(1, Math.round(score / 20));

    if (currentUser) {
      await prisma.exerciseAttempt.create({
        data: {
          userId: currentUser.id,
          lessonId: lesson.id,
          score,
          correctCount,
          totalQuestions,
          durationSeconds,
          answersDetail: JSON.stringify(results),
        },
      });

      const existing = await prisma.studentProgress.findUnique({
        where: {
          userId_lessonId: {
            userId: currentUser.id,
            lessonId: lesson.id,
          },
        },
      });

      const bestScore = Math.max(existing?.bestScore ?? 0, score);

      await prisma.studentProgress.upsert({
        where: {
          userId_lessonId: {
            userId: currentUser.id,
            lessonId: lesson.id,
          },
        },
        update: {
          theoryCompleted: true,
          bestScore,
          status: "completed",
          lastAccessedAt: new Date(),
        },
        create: {
          userId: currentUser.id,
          lessonId: lesson.id,
          theoryCompleted: true,
          theoryLastBlock: 0,
          bestScore,
          status: "completed",
        },
      });

      // Award stars to student profile
      await prisma.user.update({
        where: { id: currentUser.id },
        data: {
          stars: { increment: starsEarned },
        },
      });
    }

    return NextResponse.json({
      score,
      correctCount,
      totalQuestions,
      durationSeconds,
      starsEarned,
      byDifficulty,
      results,
      guest: !currentUser,
    });
  } catch (err) {
    console.error("Submit exercises error:", err);
    return NextResponse.json(
      { error: "Lỗi nộp bài tập." },
      { status: 500 }
    );
  }
}
