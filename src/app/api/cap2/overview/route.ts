import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const rawGrade = Number(searchParams.get("grade") || 7);
    const grade = Math.max(6, Math.min(9, rawGrade));

    const subjects = await prisma.subject.findMany({
      where: { educationLevel: "secondary" },
      orderBy: { orderIndex: "asc" },
      include: {
        chapters: {
          where: { grade },
          orderBy: { orderIndex: "asc" },
          include: {
            textbookSeries: true,
            lessons: {
              where: { status: "published" },
              orderBy: { orderIndex: "asc" },
              include: {
                _count: {
                  select: { exercises: true, theoryBlocks: true },
                },
              },
            },
          },
        },
        exams: {
          where: { grade, status: "published" },
          select: { id: true, examType: true },
        },
      },
    });

    const subjectSummaries = subjects.map((sub) => {
      const publishedLessons = sub.chapters.flatMap((c) => c.lessons);
      const totalExercises = publishedLessons.reduce(
        (sum, l) => sum + l._count.exercises,
        0
      );
      const totalTheoryBlocks = publishedLessons.reduce(
        (sum, l) => sum + l._count.theoryBlocks,
        0
      );

      return {
        id: sub.id,
        code: sub.code,
        name: sub.name,
        description: sub.description,
        chapterCount: sub.chapters.length,
        lessonCount: publishedLessons.length,
        totalExercises,
        totalTheoryBlocks,
        examCount: sub.exams.length,
        featuredChapters: sub.chapters.slice(0, 3).map((ch) => ({
          id: ch.id,
          title: ch.title,
          textbookShortName: ch.textbookSeries.shortName,
          bookCode: ch.textbookSeries.code,
          lessonCount: ch.lessons.length,
          exerciseCount: ch.lessons.reduce((s, l) => s + l._count.exercises, 0),
        })),
      };
    });

    return NextResponse.json({
      grade,
      subjects: subjectSummaries,
    });
  } catch (err) {
    console.error("Cap2 overview error:", err);
    return NextResponse.json(
      { error: "Không thể tải tổng quan Cấp 2." },
      { status: 500 }
    );
  }
}
