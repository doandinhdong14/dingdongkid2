import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { resolveExamRawExercises } from "@/lib/exam";
import { toStudentExerciseDTO } from "@/lib/grading";
import { safeJsonParse } from "@/lib/json";
import type { GradedQuestionResult } from "@/types/curriculum";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ examId: string }> }
) {
  try {
    const { examId } = await context.params;
    const { searchParams } = new URL(req.url);
    const isPreview = searchParams.get("preview") === "1";
    const currentUser = await getCurrentUser();

    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      include: { subject: true },
    });

    if (!exam) {
      return NextResponse.json(
        { error: "Không tìm thấy đề thi." },
        { status: 404 }
      );
    }

    const canPreview =
      isPreview &&
      currentUser &&
      (currentUser.role === "teacher" || currentUser.role === "super_admin");

    if (exam.status !== "published" && !canPreview) {
      return NextResponse.json(
        { error: "Đề thi này chưa được xuất bản." },
        { status: 403 }
      );
    }

    const rawQuestions = await resolveExamRawExercises(exam);
    const questions = rawQuestions.map(toStudentExerciseDTO);

    // Find sibling exams (for "Làm đề tương tự")
    const similarExams = await prisma.exam.findMany({
      where: {
        subjectId: exam.subjectId,
        grade: exam.grade,
        status: "published",
        id: { not: exam.id },
      },
      orderBy: { createdAt: "asc" },
      select: { id: true, title: true, examType: true },
      take: 5,
    });

    const latestAttempt =
      currentUser && !isPreview
        ? await prisma.examAttempt.findFirst({
            where: { userId: currentUser.id, examId: exam.id },
            orderBy: { completedAt: "desc" },
          })
        : null;

    return NextResponse.json({
      exam: {
        id: exam.id,
        title: exam.title,
        examType: exam.examType,
        grade: exam.grade,
        subject: {
          id: exam.subject.id,
          code: exam.subject.code,
          name: exam.subject.name,
        },
        chapterScope: exam.chapterScope,
        durationMinutes: exam.durationMinutes,
        questionCount: questions.length,
        questions,
      },
      similarExams,
      latestAttempt: latestAttempt
        ? {
            id: latestAttempt.id,
            score: latestAttempt.score,
            correctCount: latestAttempt.correctCount,
            totalQuestions: latestAttempt.totalQuestions,
            durationSeconds: latestAttempt.durationSeconds,
            completedAt: latestAttempt.completedAt,
            results: safeJsonParse<GradedQuestionResult[]>(
              latestAttempt.answersDetail,
              []
            ),
          }
        : null,
    });
  } catch (err) {
    console.error("Get exam error:", err);
    return NextResponse.json(
      { error: "Không thể tải chi tiết đề thi." },
      { status: 500 }
    );
  }
}
