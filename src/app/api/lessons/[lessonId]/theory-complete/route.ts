import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ lessonId: string }> }
) {
  try {
    const { lessonId } = await context.params;
    const currentUser = await getCurrentUser();
    const body = await req.json().catch(() => ({}));
    const lastBlock = Number(body.lastBlock ?? 0);

    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      select: { id: true, status: true },
    });

    if (!lesson) {
      return NextResponse.json({ error: "Không tìm thấy bài học." }, { status: 404 });
    }

    if (!currentUser) {
      // Guest student mode: acknowledge without DB write
      return NextResponse.json({
        theoryCompleted: true,
        theoryLastBlock: lastBlock,
        status: "practicing",
        guest: true,
      });
    }

    const existing = await prisma.studentProgress.findUnique({
      where: {
        userId_lessonId: {
          userId: currentUser.id,
          lessonId,
        },
      },
    });

    const nextStatus =
      existing?.status === "completed" ? "completed" : "practicing";

    const updated = await prisma.studentProgress.upsert({
      where: {
        userId_lessonId: {
          userId: currentUser.id,
          lessonId,
        },
      },
      update: {
        theoryCompleted: true,
        theoryLastBlock: Math.max(existing?.theoryLastBlock ?? 0, lastBlock),
        status: nextStatus,
        lastAccessedAt: new Date(),
      },
      create: {
        userId: currentUser.id,
        lessonId,
        theoryCompleted: true,
        theoryLastBlock: lastBlock,
        bestScore: 0,
        status: "practicing",
      },
    });

    return NextResponse.json({
      theoryCompleted: updated.theoryCompleted,
      theoryLastBlock: updated.theoryLastBlock,
      bestScore: updated.bestScore,
      status: updated.status,
    });
  } catch (err) {
    console.error("Theory complete error:", err);
    return NextResponse.json(
      { error: "Không thể cập nhật tiến độ lý thuyết." },
      { status: 500 }
    );
  }
}
