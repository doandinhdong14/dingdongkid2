"use client";

import React, { useCallback, useState } from "react";
import { Star } from "lucide-react";
import { SupermarketOrderGame } from "./games/SupermarketOrderGame";
import { RiverCargo3DGame } from "./games/RiverCargo3DGame";
import { CandyFactoryGame } from "./games/CandyFactoryGame";
import { playChime } from "@/lib/sound";

export type Cap1AppliedGameId = "supermarket" | "river_3d" | "candy_factory";

const GAME_TABS: {
  id: Cap1AppliedGameId;
  title: string;
  emoji: string;
  subtitle: string;
}[] = [
  {
    id: "supermarket",
    title: "Game 1 · Đơn hàng siêu thị",
    emoji: "🚚",
    subtitle: "Xếp hàng & giải toán",
  },
  {
    id: "river_3d",
    title: "Game 2 · Chở hàng sang sông 3D",
    emoji: "🚢",
    subtitle: "Tính nhẩm vượt vịnh",
  },
  {
    id: "candy_factory",
    title: "Game 3 · Xưởng kẹo phép tính",
    emoji: "🍬",
    subtitle: "Đặt tính & tính cột",
  },
];

export function Cap1AppliedGamesArena({
  lessonId,
  previewMode = false,
}: {
  lessonId: string;
  previewMode?: boolean;
}) {
  const [activeGame, setActiveGame] = useState<Cap1AppliedGameId>("supermarket");
  const [rewardBanner, setRewardBanner] = useState<{
    gameTitle: string;
    starsEarned: number;
  } | null>(null);

  const handleGameComplete = useCallback(
    async (gameId: Cap1AppliedGameId, score: number) => {
      playChime("complete");
      const meta = GAME_TABS.find((g) => g.id === gameId);
      if (previewMode) {
        setRewardBanner({
          gameTitle: meta?.title || "Trò chơi vận dụng",
          starsEarned: 3,
        });
        return;
      }
      try {
        const res = await fetch(`/api/lessons/${lessonId}/game`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ template: gameId, score }),
        });
        const data = await res.json();
        setRewardBanner({
          gameTitle: meta?.title || "Trò chơi vận dụng",
          starsEarned: data.starsEarned ?? 3,
        });
      } catch {
        setRewardBanner({
          gameTitle: meta?.title || "Trò chơi vận dụng",
          starsEarned: 3,
        });
      }
    },
    [lessonId, previewMode]
  );

  return (
    <div className="space-y-4">
      {/* Switcher for ONLY the 3 Integrated Games */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {GAME_TABS.map((g) => {
          const isActive = activeGame === g.id;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => {
                playChime("success");
                setActiveGame(g.id);
              }}
              className={`rounded-2xl border-2 px-4 py-3 text-left flex items-center gap-3 transition cursor-pointer ${
                isActive
                  ? "bg-gradient-to-b from-emerald-50 to-emerald-100 border-emerald-400 shadow-[0_4px_0_#10b981] scale-[1.01]"
                  : "bg-white border-amber-200 hover:border-emerald-300 hover:bg-emerald-50/40"
              }`}
            >
              <span className="text-3xl shrink-0" aria-hidden="true">
                {g.emoji}
              </span>
              <div className="min-w-0">
                <div className="ddk-heading text-sm sm:text-base font-extrabold text-slate-900 truncate">
                  {g.title}
                </div>
                <div className="text-xs font-bold text-slate-500 truncate">
                  {g.subtitle}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {rewardBanner && (
        <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-extrabold text-amber-900">
            <Star className="w-5 h-5 fill-amber-400 text-amber-500 shrink-0" />
            <span>
              Chúc mừng! Hoàn thành {rewardBanner.gameTitle} · Nhận +{rewardBanner.starsEarned} sao thưởng!
            </span>
          </div>
          <button
            type="button"
            onClick={() => setRewardBanner(null)}
            className="text-xs font-extrabold text-amber-700 hover:underline shrink-0"
          >
            Ẩn
          </button>
        </div>
      )}

      {/* Active Game Viewport */}
      <div>
        {activeGame === "supermarket" && (
          <SupermarketOrderGame
            onComplete={(score) => handleGameComplete("supermarket", score)}
          />
        )}
        {activeGame === "river_3d" && (
          <RiverCargo3DGame
            onComplete={(score) => handleGameComplete("river_3d", score)}
          />
        )}
        {activeGame === "candy_factory" && (
          <CandyFactoryGame
            onComplete={(score) => handleGameComplete("candy_factory", score)}
          />
        )}
      </div>
    </div>
  );
}
