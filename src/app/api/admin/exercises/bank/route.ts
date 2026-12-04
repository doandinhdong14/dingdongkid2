import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/auth";
import { safeJsonParse } from "@/lib/json";
import type {
  DifficultyLevel,
  ExercisePayload,
  ExercisePrompt,
  ExerciseType,
} from "@/types/curriculum";

export async function GET(req: NextRequest) {
  const user = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const grade = searchParams.get("grade")
    ? Number(searchParams.get("grade"))
    : undefined;
  const subjectCode = searchParams.get("subject");
  const q = searchParams.get("q")?.trim().toLowerCase();

  const exercises = await prisma.exercise.findMany({
    where: {
      lesson: {
        chapter: {
          ...(grade ? { grade } : {}),
          subject: {
            educationLevel: "secondary",
            ...(subjectCode && subjectCode !== "all" ? { code: subjectCode } : {}),
          },
        },
      },
    },
    orderBy: [{ lesson: { chapter: { grade: "asc" } } }, { orderIndex: "asc" }],
    include: {
      lesson: {
        select: {
          id: true,
          title: true,
          chapter: {
            select: {
              title: true,
              grade: true,
              subject: { select: { code: true, name: true } },
            },
          },
        },
      },
    },
    take: 150,
  });

  const mapped = exercises
    .map((e) => ({
      id: e.id,
      lessonId: e.lessonId,
      lessonTitle: e.lesson.title,
      chapterTitle: e.lesson.chapter.title,
      grade: e.lesson.chapter.grade,
      subjectCode: e.lesson.chapter.subject.code,
      subjectName: e.lesson.chapter.subject.name,
      questionType: e.questionType as ExerciseType,
      difficulty: e.difficulty as DifficultyLevel,
      prompt: safeJsonParse<ExercisePrompt>(e.prompt, { text: "" }),
      payload: safeJsonParse<ExercisePayload>(e.payload, {} as ExercisePayload),
      hint: e.hint,
      explanation: e.explanation,
      audioUrl: e.audioUrl,
      imageUrl: e.imageUrl,
      gameCompatible: e.gameCompatible,
      orderIndex: e.orderIndex,
    }))
    .filter((item) => {
      if (!q) return true;
      return (
        item.prompt.text.toLowerCase().includes(q) ||
        item.lessonTitle.toLowerCase().includes(q) ||
        item.chapterTitle.toLowerCase().includes(q)
      );
    });

  return NextResponse.json({ exercises: mapped });
}
