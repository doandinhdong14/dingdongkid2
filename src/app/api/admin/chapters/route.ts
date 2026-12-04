import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { canTeacherAccessScope, requireAdminUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const user = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const subjectId = String(body.subjectId || "");
    const textbookSeriesId = String(body.textbookSeriesId || "");
    const grade = Number(body.grade);
    const title = String(body.title || "").trim();
    const description = String(body.description || "").trim();

    if (!subjectId || !textbookSeriesId || !grade || !title) {
      return NextResponse.json(
        { error: "Thiếu thông tin chương bắt buộc." },
        { status: 400 }
      );
    }

    const subject = await prisma.subject.findUnique({ where: { id: subjectId } });
    if (!subject) {
      return NextResponse.json({ error: "Môn học không tồn tại." }, { status: 404 });
    }

    if (!canTeacherAccessScope(user, subject.code, grade)) {
      return NextResponse.json(
        { error: "Bạn không có quyền tạo chương ở môn/lớp này." },
        { status: 403 }
      );
    }

    const maxOrder = await prisma.chapter.aggregate({
      where: { subjectId, grade, textbookSeriesId },
      _max: { orderIndex: true },
    });

    const chapter = await prisma.chapter.create({
      data: {
        subjectId,
        textbookSeriesId,
        grade,
        title,
        description,
        orderIndex: (maxOrder._max.orderIndex ?? 0) + 1,
      },
      include: {
        subject: true,
        textbookSeries: true,
        lessons: true,
      },
    });

    return NextResponse.json({ chapter }, { status: 201 });
  } catch (err) {
    console.error("Create chapter error:", err);
    return NextResponse.json({ error: "Lỗi tạo chương." }, { status: 500 });
  }
}
