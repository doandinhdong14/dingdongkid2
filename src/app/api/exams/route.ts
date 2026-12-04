import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { countExamQuestions } from "@/lib/exam";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const grade = Number(searchParams.get("grade") || 7);
    const subjectCode = searchParams.get("subject") || "math";
    const examType = searchParams.get("type"); // 15p | 45p | semester | all

    const currentUser = await getCurrentUser();

    const subjects = await prisma.subject.findMany({
      where: { educationLevel: "secondary" },
      orderBy: { orderIndex: "asc" },
    });

    const activeSubject =
      subjects.find((s) => s.code === subjectCode) ?? subjects[0];

    if (!activeSubject) {
      return NextResponse.json({ subjects, exams: [] });
    }

    const exams = await prisma.exam.findMany({
      where: {
        subjectId: activeSubject.id,
        grade,
        status: "published",
        ...(examType && examType !== "all" ? { examType } : {}),
      },
      orderBy: [{ examType: "asc" }, { createdAt: "asc" }],
    });

    const examIds = exams.map((e) => e.id);
    const attempts =
      currentUser && examIds.length > 0
        ? await prisma.examAttempt.findMany({
            where: { userId: currentUser.id, examId: { in: examIds } },
            orderBy: { completedAt: "desc" },
          })
        : [];

    const attemptMap = new Map<
      string,
      { count: number; bestScore: number; lastAttemptId: string; lastScore: number }
    >();
    for (const att of attempts) {
      const existing = attemptMap.get(att.examId);
      if (!existing) {
        attemptMap.set(att.examId, {
          count: 1,
          bestScore: att.score,
          lastAttemptId: att.id,
          lastScore: att.score,
        });
      } else {
        existing.count += 1;
        existing.bestScore = Math.max(existing.bestScore, att.score);
      }
    }

    return NextResponse.json({
      grade,
      activeSubject,
      subjects,
      exams: exams.map((e) => {
        const stats = attemptMap.get(e.id);
        return {
          id: e.id,
          title: e.title,
          examType: e.examType,
          grade: e.grade,
          subjectCode: activeSubject.code,
          subjectName: activeSubject.name,
          chapterScope: e.chapterScope,
          durationMinutes: e.durationMinutes,
          questionCount: countExamQuestions(e),
          completed: Boolean(stats),
          attemptsCount: stats?.count ?? 0,
          bestScore: stats?.bestScore ?? null,
          lastScore: stats?.lastScore ?? null,
          lastAttemptId: stats?.lastAttemptId ?? null,
        };
      }),
    });
  } catch (err) {
    console.error("List exams error:", err);
    return NextResponse.json(
      { error: "Không thể tải danh sách đề thi." },
      { status: 500 }
    );
  }
}
