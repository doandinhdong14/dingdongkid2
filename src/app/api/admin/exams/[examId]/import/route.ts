import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { canTeacherAccessScope, requireAdminUser } from "@/lib/auth";
import { computeGameCompatible } from "@/lib/grading";
import { safeJsonParse, safeJsonStringify } from "@/lib/json";
import { parseSpreadsheetBuffer } from "@/lib/spreadsheet";
import type { AdminExerciseDTO } from "@/types/curriculum";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ examId: string }> }
) {
  const user = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { examId } = await context.params;
  const exam = await prisma.exam.findUnique({
    where: { id: examId },
    include: { subject: true },
  });

  if (!exam) {
    return NextResponse.json({ error: "Không tìm thấy đề thi." }, { status: 404 });
  }

  if (!canTeacherAccessScope(user, exam.subject.code, exam.grade)) {
    return NextResponse.json({ error: "Không có quyền chỉnh sửa." }, { status: 403 });
  }

  const formData = await req.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Vui lòng đính kèm file Excel (.xlsx) hoặc CSV." },
      { status: 400 }
    );
  }

  const parsed = parseSpreadsheetBuffer(await file.arrayBuffer());
  if (parsed.length === 0) {
    return NextResponse.json(
      { error: "Không tìm thấy câu hỏi hợp lệ trong file." },
      { status: 400 }
    );
  }

  const existingInline = safeJsonParse<AdminExerciseDTO[]>(exam.exercises, []);
  const startOrder = existingInline.length;

  const added: AdminExerciseDTO[] = parsed.map((item, idx) => ({
    id: `exam-q-${Date.now().toString(36)}-${idx}`,
    questionType: item.questionType,
    difficulty: item.difficulty || "easy",
    prompt: item.prompt,
    payload: item.payload,
    hint: item.hint || "",
    explanation: item.explanation || "",
    audioUrl: item.audioUrl ?? null,
    imageUrl: item.imageUrl ?? null,
    gameCompatible: computeGameCompatible(item.prompt, item.questionType),
    orderIndex: startOrder + idx + 1,
  }));

  const merged = [...existingInline, ...added];

  await prisma.exam.update({
    where: { id: examId },
    data: { exercises: safeJsonStringify(merged) },
  });

  return NextResponse.json({ addedCount: added.length, exercises: merged });
}
