import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { safeJsonParse } from "@/lib/json";
import type { GameConfig } from "@/types/curriculum";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const rawGrade = Number(searchParams.get("grade") || 3);
    const grade = Math.max(1, Math.min(5, Number.isFinite(rawGrade) ? rawGrade : 3));

    const currentUser = await getCurrentUser();

    const [subjects, textbookSeries, chapters] = await Promise.all([
      prisma.subject.findMany({
        where: { educationLevel: "primary" },
        orderBy: { orderIndex: "asc" },
      }),
      prisma.textbookSeries.findMany({
        orderBy: { orderIndex: "asc" },
      }),
      prisma.chapter.findMany({
        where: {
          grade,
          subject: { educationLevel: "primary" },
        },
        orderBy: [{ orderIndex: "asc" }],
        include: {
          subject: true,
          textbookSeries: true,
          lessons: {
            where: { status: "published" },
            orderBy: { orderIndex: "asc" },
            include: {
              _count: {
                select: { theoryBlocks: true, exercises: true },
              },
              exercises: {
                where: { gameCompatible: true },
                select: { id: true },
              },
            },
          },
        },
      }),
    ]);

    const lessonIds = chapters.flatMap((c) => c.lessons.map((l) => l.id));
    const progressRows =
      currentUser && lessonIds.length > 0
        ? await prisma.studentProgress.findMany({
            where: {
              userId: currentUser.id,
              lessonId: { in: lessonIds },
            },
          })
        : [];
    const progressMap = new Map(progressRows.map((p) => [p.lessonId, p]));

    const formattedChapters = chapters.map((ch) => ({
      id: ch.id,
      title: ch.title,
      description: ch.description,
      grade: ch.grade,
      subjectCode: ch.subject.code,
      subjectName: ch.subject.name,
      textbookCode: ch.textbookSeries.code,
      textbookShortName: ch.textbookSeries.shortName,
      lessons: ch.lessons.map((l) => {
        const prog = progressMap.get(l.id);
        const gameConfig = safeJsonParse<GameConfig>(l.gameConfig, {
          enabled: true,
          template: "obstacle_run",
          title: l.title,
        });
        return {
          id: l.id,
          title: l.title,
          slug: l.slug,
          summary: l.summary,
          theoryCount: l._count.theoryBlocks,
          exerciseCount: l._count.exercises,
          gameCompatibleCount: l.exercises.length,
          gameConfig,
          progress: prog
            ? {
                theoryCompleted: prog.theoryCompleted,
                bestScore: prog.bestScore,
                status: prog.status,
              }
            : {
                theoryCompleted: false,
                bestScore: 0,
                status: "not_started",
              },
        };
      }),
    }));

    const subjectSummaries = subjects.map((sub) => {
      const subChapters = formattedChapters.filter((c) => c.subjectCode === sub.code);
      const subLessons = subChapters.flatMap((c) => c.lessons);
      return {
        id: sub.id,
        code: sub.code,
        name: sub.name,
        description: sub.description,
        chapterCount: subChapters.length,
        lessonCount: subLessons.length,
        theoryCount: subLessons.reduce((acc, l) => acc + l.theoryCount, 0),
        exerciseCount: subLessons.reduce((acc, l) => acc + l.exerciseCount, 0),
        gameCount: subLessons.filter((l) => l.gameConfig.enabled && l.exerciseCount > 0)
          .length,
      };
    });

    return NextResponse.json({
      grade,
      subjects: subjectSummaries,
      textbookSeries,
      chapters: formattedChapters,
    });
  } catch (err) {
    console.error("Cap 1 overview error:", err);
    return NextResponse.json(
      { error: "Lỗi tải dữ liệu Cấp 1." },
      { status: 500 }
    );
  }
}
