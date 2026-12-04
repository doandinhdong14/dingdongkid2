import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { safeJsonParse } from "@/lib/json";
import type { GameConfig } from "@/types/curriculum";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const level = searchParams.get("level") || "primary"; // primary | secondary
    const grade = Number(searchParams.get("grade") || (level === "primary" ? 3 : 7));
    const subjectCode = searchParams.get("subject") || "math";
    const bookCode = searchParams.get("book") || "all";

    const currentUser = await getCurrentUser();

    const subjects = await prisma.subject.findMany({
      where: { educationLevel: level },
      orderBy: { orderIndex: "asc" },
    });

    const textbookSeriesList = await prisma.textbookSeries.findMany({
      orderBy: { orderIndex: "asc" },
    });

    const activeSubject = subjects.find((s) => s.code === subjectCode) ?? subjects[0];
    const activeBook =
      bookCode === "all"
        ? null
        : textbookSeriesList.find((b) => b.code === bookCode) ??
          textbookSeriesList[0];

    if (!activeSubject || (bookCode !== "all" && !activeBook)) {
      return NextResponse.json({
        subjects,
        textbookSeries: textbookSeriesList,
        chapters: [],
      });
    }

    // Fetch chapters matching subject + grade + selected book (or all books)
    const chapters = await prisma.chapter.findMany({
      where: {
        subjectId: activeSubject.id,
        grade,
        ...(activeBook ? { textbookSeriesId: activeBook.id } : {}),
      },
      orderBy: { orderIndex: "asc" },
      include: {
        textbookSeries: true,
        lessons: {
          where: { status: "published" },
          orderBy: { orderIndex: "asc" },
          include: {
            _count: {
              select: { theoryBlocks: true, exercises: true },
            },
          },
        },
      },
    });

    // Load progress for logged in student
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
      orderIndex: ch.orderIndex,
      textbookCode: ch.textbookSeries.code,
      textbookShortName: ch.textbookSeries.shortName,
      lessons: ch.lessons.map((l) => {
        const prog = progressMap.get(l.id);
        return {
          id: l.id,
          title: l.title,
          slug: l.slug,
          summary: l.summary,
          orderIndex: l.orderIndex,
          theoryCount: l._count.theoryBlocks,
          exerciseCount: l._count.exercises,
          gameConfig: safeJsonParse<GameConfig>(l.gameConfig, {
            enabled: true,
            template: "obstacle_run",
            title: "Thử thách trò chơi",
          }),
          progress: prog
            ? {
                theoryCompleted: prog.theoryCompleted,
                theoryLastBlock: prog.theoryLastBlock,
                bestScore: prog.bestScore,
                status: prog.status,
              }
            : {
                theoryCompleted: false,
                theoryLastBlock: 0,
                bestScore: 0,
                status: "not_started",
              },
        };
      }),
    }));

    return NextResponse.json({
      level,
      grade,
      activeSubject,
      activeBook,
      subjects,
      textbookSeries: textbookSeriesList,
      chapters: formattedChapters,
    });
  } catch (err) {
    console.error("Curriculum API error:", err);
    return NextResponse.json(
      { error: "Không thể tải cây chương trình." },
      { status: 500 }
    );
  }
}
