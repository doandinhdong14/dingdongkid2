import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [lessonAttempts, examAttempts] = await Promise.all([
    prisma.exerciseAttempt.findMany({
      where: { userId: user.id },
      orderBy: { completedAt: "desc" },
      take: 20,
      include: {
        lesson: {
          include: {
            chapter: { include: { subject: true } },
          },
        },
      },
    }),
    prisma.examAttempt.findMany({
      where: { userId: user.id },
      orderBy: { completedAt: "desc" },
      take: 20,
      include: {
        exam: {
          include: { subject: true },
        },
      },
    }),
  ]);

  return NextResponse.json({
    lessonAttempts: lessonAttempts.map((a) => ({
      id: a.id,
      lessonId: a.lessonId,
      title: a.lesson.title,
      grade: a.lesson.chapter.grade,
      subjectName: a.lesson.chapter.subject.name,
      score: a.score,
      correctCount: a.correctCount,
      totalQuestions: a.totalQuestions,
      durationSeconds: a.durationSeconds,
      completedAt: a.completedAt,
    })),
    examAttempts: examAttempts.map((a) => ({
      id: a.id,
      examId: a.examId,
      title: a.exam.title,
      examType: a.exam.examType,
      grade: a.exam.grade,
      subjectName: a.exam.subject.name,
      score: a.score,
      correctCount: a.correctCount,
      totalQuestions: a.totalQuestions,
      durationSeconds: a.durationSeconds,
      completedAt: a.completedAt,
    })),
  });
}
