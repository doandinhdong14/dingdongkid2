import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { canTeacherAccessScope, requireAdminUser } from "@/lib/auth";
import { computeGameCompatible } from "@/lib/grading";
import {
  parseSpreadsheetBuffer,
  type RawBulkExercise,
} from "@/lib/spreadsheet";
import type { ExercisePrompt } from "@/types/curriculum";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ lessonId: string }> }
) {
  const user = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { lessonId } = await context.params;
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: { chapter: { include: { subject: true } } },
  });

  if (!lesson) {
    return NextResponse.json({ error: "Không tìm thấy bài học." }, { status: 404 });
  }
  if (!canTeacherAccessScope(user, lesson.chapter.subject.code, lesson.chapter.grade)) {
    return NextResponse.json({ error: "Không có quyền chỉnh sửa." }, { status: 403 });
  }

  const contentType = req.headers.get("content-type") || "";
  let itemsToInsert: RawBulkExercise[] = [];

  if (contentType.includes("multipart/form-data")) {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Vui lòng đính kèm file Excel (.xlsx) hoặc CSV." },
        { status: 400 }
      );
    }
    itemsToInsert = parseSpreadsheetBuffer(await file.arrayBuffer());
  } else {
    const body = await req.json();
    if (Array.isArray(body.exercises)) {
      itemsToInsert = body.exercises;
    } else {
      itemsToInsert = [body];
    }
  }

  if (itemsToInsert.length === 0) {
    return NextResponse.json(
      { error: "Không có câu hỏi hợp lệ để thêm." },
      { status: 400 }
    );
  }

  const maxOrder = await prisma.exercise.aggregate({
    where: { lessonId },
    _max: { orderIndex: true },
  });
  let nextOrder = (maxOrder._max.orderIndex ?? 0) + 1;

  const created = await prisma.$transaction(async (tx) => {
    const rows = [];
    for (const item of itemsToInsert) {
      const prompt: ExercisePrompt = item.prompt ?? { text: "" };
      const gameCompatible =
        item.gameCompatible !== undefined
          ? Boolean(item.gameCompatible)
          : computeGameCompatible(prompt, item.questionType);

      const row = await tx.exercise.create({
        data: {
          lessonId,
          questionType: item.questionType,
          difficulty: item.difficulty || "easy",
          prompt: JSON.stringify(prompt),
          payload: JSON.stringify(item.payload ?? {}),
          hint: String(item.hint || "").trim(),
          explanation: String(item.explanation || "").trim(),
          audioUrl: item.audioUrl || null,
          imageUrl: item.imageUrl || null,
          gameCompatible,
          orderIndex: nextOrder++,
        },
      });
      rows.push(row);
    }

    await tx.lesson.update({
      where: { id: lessonId },
      data: {
        updatedById: user.id,
        revisions: {
          create: {
            editorId: user.id,
            action: "updated_exercises",
            note: `Thêm ${rows.length} câu hỏi bài tập`,
            snapshot: JSON.stringify({ added: rows.length }),
          },
        },
      },
    });

    return rows;
  });

  return NextResponse.json(
    {
      exercises: created.map((e) => ({
        id: e.id,
        lessonId: e.lessonId,
        questionType: e.questionType,
        difficulty: e.difficulty,
        prompt: JSON.parse(e.prompt),
        payload: JSON.parse(e.payload),
        hint: e.hint,
        explanation: e.explanation,
        audioUrl: e.audioUrl,
        imageUrl: e.imageUrl,
        gameCompatible: e.gameCompatible,
        orderIndex: e.orderIndex,
      })),
    },
    { status: 201 }
  );
}
