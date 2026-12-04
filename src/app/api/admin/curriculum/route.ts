import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const user = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const level = searchParams.get("level");
  const grade = searchParams.get("grade") ? Number(searchParams.get("grade")) : undefined;
  const subjectCode = searchParams.get("subject");
  const bookCode = searchParams.get("book");

  const [subjects, textbookSeries, chapters] = await Promise.all([
    prisma.subject.findMany({
      orderBy: [{ educationLevel: "asc" }, { orderIndex: "asc" }],
    }),
    prisma.textbookSeries.findMany({
      orderBy: { orderIndex: "asc" },
    }),
    prisma.chapter.findMany({
      where: {
        ...(grade ? { grade } : {}),
        ...(subjectCode || level
          ? {
              subject: {
                ...(subjectCode ? { code: subjectCode } : {}),
                ...(level ? { educationLevel: level } : {}),
              },
            }
          : {}),
        ...(bookCode ? { textbookSeries: { code: bookCode } } : {}),
      },
      orderBy: [{ grade: "asc" }, { orderIndex: "asc" }],
      include: {
        subject: true,
        textbookSeries: true,
        lessons: {
          orderBy: { orderIndex: "asc" },
          include: {
            _count: { select: { theoryBlocks: true, exercises: true } },
          },
        },
      },
    }),
  ]);

  return NextResponse.json({
    subjects,
    textbookSeries,
    chapters: chapters.map((ch) => ({
      id: ch.id,
      title: ch.title,
      description: ch.description,
      grade: ch.grade,
      orderIndex: ch.orderIndex,
      subjectId: ch.subjectId,
      subject: ch.subject,
      textbookSeriesId: ch.textbookSeriesId,
      textbookSeries: ch.textbookSeries,
      lessons: ch.lessons.map((l) => ({
        id: l.id,
        title: l.title,
        slug: l.slug,
        status: l.status,
        orderIndex: l.orderIndex,
        theoryCount: l._count.theoryBlocks,
        exerciseCount: l._count.exercises,
      })),
    })),
  });
}
