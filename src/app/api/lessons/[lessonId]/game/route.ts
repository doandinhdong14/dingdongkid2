import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { safeJsonParse } from "@/lib/json";
import type {
  ExercisePrompt,
  FillInBlankPayload,
  GameConfig,
  MatchingPayload,
  MultipleChoicePayload,
  OrderingPayload,
  SingleChoicePayload,
} from "@/types/curriculum";

export interface GameObstacleRound {
  id: string;
  prompt: string;
  imageUrl?: string | null;
  options: { id: string; text: string }[];
  correctOptionId: string;
  explanation: string;
}

export interface GameFlipPair {
  id: string;
  left: string;
  right: string;
  leftImageUrl?: string;
  rightImageUrl?: string;
}

export interface GameTrainRound {
  id: string;
  prompt: string;
  items: { id: string; text: string }[];
  explanation: string;
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ lessonId: string }> }
) {
  try {
    const { lessonId } = await context.params;
    const isPreview = new URL(req.url).searchParams.get("preview") === "1";
    const currentUser = await getCurrentUser();

    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        chapter: { include: { subject: true } },
        exercises: { orderBy: { orderIndex: "asc" } },
      },
    });

    if (!lesson) {
      return NextResponse.json({ error: "Không tìm thấy bài học." }, { status: 404 });
    }

    const canPreview =
      isPreview &&
      currentUser &&
      (currentUser.role === "teacher" || currentUser.role === "super_admin");

    if (lesson.status !== "published" && !canPreview) {
      return NextResponse.json(
        { error: "Bài học chưa được xuất bản." },
        { status: 403 }
      );
    }

    const gameConfig = safeJsonParse<GameConfig>(lesson.gameConfig, {
      enabled: true,
      template: "obstacle_run",
      title: "Thử thách trò chơi",
    });

    const pool = lesson.exercises.some((e) => e.gameCompatible)
      ? lesson.exercises.filter((e) => e.gameCompatible)
      : lesson.exercises;

    const obstacleRounds: GameObstacleRound[] = [];
    const flipPairs: GameFlipPair[] = [];
    const trainRounds: GameTrainRound[] = [];

    for (const ex of pool) {
      const prompt = safeJsonParse<ExercisePrompt>(ex.prompt, { text: "" });
      const promptText = prompt.text || "Trả lời câu hỏi sau:";

      if (ex.questionType === "single_choice") {
        const p = safeJsonParse<SingleChoicePayload>(ex.payload, {
          options: [],
          correct_option_id: "",
        });
        if (p.options?.length >= 2 && p.correct_option_id) {
          obstacleRounds.push({
            id: ex.id,
            prompt: promptText,
            imageUrl: ex.imageUrl,
            options: p.options.map((o) => ({ id: o.id, text: o.text })),
            correctOptionId: p.correct_option_id,
            explanation: ex.explanation,
          });
          const correctOpt = p.options.find((o) => o.id === p.correct_option_id);
          if (correctOpt && promptText.length <= 90) {
            flipPairs.push({
              id: `${ex.id}-qa`,
              left: promptText,
              right: correctOpt.text,
            });
          }
        }
      } else if (ex.questionType === "multiple_choice") {
        const p = safeJsonParse<MultipleChoicePayload>(ex.payload, {
          options: [],
          correct_option_ids: [],
        });
        if (p.options?.length >= 2 && p.correct_option_ids?.length > 0) {
          const firstCorrect = p.correct_option_ids[0];
          obstacleRounds.push({
            id: ex.id,
            prompt: promptText,
            imageUrl: ex.imageUrl,
            options: p.options.map((o) => ({ id: o.id, text: o.text })),
            correctOptionId: firstCorrect,
            explanation: ex.explanation,
          });
        }
      } else if (ex.questionType === "matching") {
        const p = safeJsonParse<MatchingPayload>(ex.payload, { pairs: [] });
        for (const pair of p.pairs ?? []) {
          flipPairs.push({
            id: `${ex.id}-${pair.id}`,
            left: pair.left_item,
            right: pair.right_item,
            leftImageUrl: pair.left_image_url,
            rightImageUrl: pair.right_image_url,
          });
        }
        // Also convert matching pairs into mini obstacle rounds if needed
        if ((p.pairs ?? []).length >= 2) {
          const allRights = p.pairs.map((pr) => pr.right_item);
          for (const pair of p.pairs.slice(0, 3)) {
            const distractors = allRights
              .filter((r) => r !== pair.right_item)
              .slice(0, 3);
            const opts = [
              { id: "c", text: pair.right_item },
              ...distractors.map((d, dIdx) => ({ id: `d${dIdx}`, text: d })),
            ];
            obstacleRounds.push({
              id: `${ex.id}-${pair.id}-mc`,
              prompt: `Ghép đúng với "${pair.left_item}":`,
              options: opts,
              correctOptionId: "c",
              explanation: ex.explanation || `${pair.left_item} ↔ ${pair.right_item}`,
            });
          }
        }
      } else if (ex.questionType === "ordering") {
        const p = safeJsonParse<OrderingPayload>(ex.payload, { items: [] });
        if ((p.items ?? []).length >= 2) {
          trainRounds.push({
            id: ex.id,
            prompt: promptText,
            items: p.items,
            explanation: ex.explanation,
          });
        }
      } else if (ex.questionType === "fill_in_blank") {
        const p = safeJsonParse<FillInBlankPayload>(ex.payload, {
          template_text: "",
          answers: [],
        });
        const firstAns = p.answers?.[0]?.accepted_values?.[0];
        if (firstAns && p.template_text && p.template_text.length <= 100) {
          flipPairs.push({
            id: `${ex.id}-fb`,
            left: p.template_text.replace(/\{\{blank_\d+\}\}/g, "___"),
            right: firstAns,
          });
        }
      }
    }

    return NextResponse.json({
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      grade: lesson.chapter.grade,
      educationLevel: lesson.chapter.subject.educationLevel,
      gameConfig,
      obstacleRounds: obstacleRounds.slice(0, 10),
      flipPairs: flipPairs.slice(0, 6),
      trainRounds: trainRounds.slice(0, 5),
    });
  } catch (err) {
    console.error("Load game data error:", err);
    return NextResponse.json(
      { error: "Lỗi tải dữ liệu trò chơi." },
      { status: 500 }
    );
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ lessonId: string }> }
) {
  try {
    const { lessonId } = await context.params;
    const currentUser = await getCurrentUser();
    const body = await req.json();
    const score = Math.max(0, Math.min(100, Number(body.score ?? 100)));

    const starsEarned = score >= 80 ? 3 : score >= 50 ? 2 : 1;

    if (currentUser) {
      const updated = await prisma.user.update({
        where: { id: currentUser.id },
        data: { stars: { increment: starsEarned } },
        select: { stars: true },
      });

      const existingProgress = await prisma.studentProgress.findUnique({
        where: {
          userId_lessonId: {
            userId: currentUser.id,
            lessonId,
          },
        },
      });
      if (!existingProgress) {
        await prisma.studentProgress.create({
          data: {
            userId: currentUser.id,
            lessonId,
            theoryCompleted: true,
            bestScore: score,
            status: "completed",
          },
        });
      }

      return NextResponse.json({
        starsEarned,
        totalStars: updated.stars,
        guest: false,
      });
    }

    return NextResponse.json({
      starsEarned,
      totalStars: null,
      guest: true,
    });
  } catch (err) {
    console.error("Game reward error:", err);
    return NextResponse.json(
      { error: "Lỗi lưu thưởng trò chơi." },
      { status: 500 }
    );
  }
}
