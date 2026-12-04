import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/auth";

export async function GET() {
  const user = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [lessons, exercisesCountBySubject, recentLessons, mediaCount, usersCount] =
    await Promise.all([
      prisma.lesson.findMany({
        select: {
          id: true,
          status: true,
          chapter: {
            select: {
              grade: true,
              subject: { select: { code: true, name: true, educationLevel: true } },
            },
          },
          _count: { select: { exercises: true, theoryBlocks: true } },
        },
      }),
      prisma.subject.findMany({
        orderBy: [{ educationLevel: "asc" }, { orderIndex: "asc" }],
        include: {
          chapters: {
            include: {
              lessons: {
                include: {
                  _count: { select: { exercises: true } },
                },
              },
            },
          },
        },
      }),
      prisma.lesson.findMany({
        orderBy: { updatedAt: "desc" },
        take: 8,
        include: {
          updatedBy: { select: { fullName: true } },
          chapter: {
            include: {
              subject: true,
              textbookSeries: true,
            },
          },
          _count: { select: { theoryBlocks: true, exercises: true } },
        },
      }),
      prisma.mediaAsset.count(),
      prisma.user.count(),
    ]);

  const statusCounts = {
    draft: lessons.filter((l) => l.status === "draft").length,
    in_review: lessons.filter((l) => l.status === "in_review").length,
    published: lessons.filter((l) => l.status === "published").length,
    archived: lessons.filter((l) => l.status === "archived").length,
    total: lessons.length,
  };

  const totalExercises = lessons.reduce(
    (sum, l) => sum + l._count.exercises,
    0
  );

  const subjectStats = exercisesCountBySubject.map((sub) => {
    const subLessons = sub.chapters.flatMap((c) => c.lessons);
    const subExercises = subLessons.reduce(
      (sum, l) => sum + l._count.exercises,
      0
    );
    return {
      id: sub.id,
      code: sub.code,
      name: sub.name,
      educationLevel: sub.educationLevel,
      lessonCount: subLessons.length,
      exerciseCount: subExercises,
    };
  });

  return NextResponse.json({
    statusCounts,
    totalExercises,
    mediaCount,
    usersCount,
    subjectStats,
    recentLessons: recentLessons.map((l) => ({
      id: l.id,
      title: l.title,
      status: l.status,
      grade: l.chapter.grade,
      subjectName: l.chapter.subject.name,
      educationLevel: l.chapter.subject.educationLevel,
      textbookShortName: l.chapter.textbookSeries.shortName,
      updatedAt: l.updatedAt,
      updatedBy: l.updatedBy?.fullName || "Hệ thống",
      theoryCount: l._count.theoryBlocks,
      exerciseCount: l._count.exercises,
    })),
  });
}
