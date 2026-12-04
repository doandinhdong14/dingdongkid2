import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { safeJsonParse } from "@/lib/json";
import { toStudentExerciseDTO } from "@/lib/grading";
import type { GameConfig, TheoryBlockContent, TheoryBlockType } from "@/types/curriculum";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ lessonId: string }> }
) {
  try {
    const { lessonId } = await context.params;
    const isPreview = new URL(req.url).searchParams.get("preview") === "1";
    const currentUser = await getCurrentUser();

    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        chapter: {
          include: {
            subject: true,
            textbookSeries: true,
          },
        },
        theoryBlocks: {
          orderBy: { orderIndex: "asc" },
        },
        exercises: {
          orderBy: { orderIndex: "asc" },
        },
      },
    });

    if (!lesson) {
      return NextResponse.json(
        { error: "Không tìm thấy bài học." },
        { status: 404 }
      );
    }

    const canPreviewUnpublished =
      isPreview &&
      currentUser &&
      (currentUser.role === "teacher" || currentUser.role === "super_admin");

    if (lesson.status !== "published" && !canPreviewUnpublished) {
      return NextResponse.json(
        { error: "Bài học này chưa được xuất bản." },
        { status: 403 }
      );
    }

    const progress =
      currentUser && !isPreview
        ? await prisma.studentProgress.findUnique({
            where: {
              userId_lessonId: {
                userId: currentUser.id,
                lessonId: lesson.id,
              },
            },
          })
        : null;

    const attempts =
      currentUser && !isPreview
        ? await prisma.exerciseAttempt.findMany({
            where: { userId: currentUser.id, lessonId: lesson.id },
            orderBy: { completedAt: "desc" },
            take: 5,
          })
        : [];

    return NextResponse.json({
      lesson: {
        id: lesson.id,
        title: lesson.title,
        slug: lesson.slug,
        summary: lesson.summary,
        status: lesson.status,
        educationLevel: lesson.chapter.subject.educationLevel,
        grade: lesson.chapter.grade,
        subject: {
          id: lesson.chapter.subject.id,
          code: lesson.chapter.subject.code,
          name: lesson.chapter.subject.name,
        },
        textbookSeries: {
          code: lesson.chapter.textbookSeries.code,
          name: lesson.chapter.textbookSeries.name,
          shortName: lesson.chapter.textbookSeries.shortName,
        },
        chapter: {
          id: lesson.chapter.id,
          title: lesson.chapter.title,
        },
        gameConfig: safeJsonParse<GameConfig>(lesson.gameConfig, {
          enabled: true,
          template: "obstacle_run",
          title: "Thử thách trò chơi",
        }),
        theoryBlocks: lesson.theoryBlocks.map((b) => ({
          id: b.id,
          blockType: b.blockType as TheoryBlockType,
          title: b.title,
          content: safeJsonParse<TheoryBlockContent>(b.content, { items: [] }),
          orderIndex: b.orderIndex,
        })),
        exercises: lesson.exercises.map(toStudentExerciseDTO),
        gameCompatibleCount: lesson.exercises.filter((e) => e.gameCompatible).length,
      },
      progress: progress
        ? {
            theoryCompleted: progress.theoryCompleted,
            theoryLastBlock: progress.theoryLastBlock,
            bestScore: progress.bestScore,
            status: progress.status,
          }
        : {
            theoryCompleted: false,
            theoryLastBlock: 0,
            bestScore: 0,
            status: "not_started",
          },
      recentAttempts: attempts.map((a) => ({
        id: a.id,
        score: a.score,
        correctCount: a.correctCount,
        totalQuestions: a.totalQuestions,
        durationSeconds: a.durationSeconds,
        completedAt: a.completedAt,
      })),
    });
  } catch (err) {
    console.error("Get lesson error:", err);
    return NextResponse.json(
      { error: "Lỗi tải chi tiết bài học." },
      { status: 500 }
    );
  }
}
