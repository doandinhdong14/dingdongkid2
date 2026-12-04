"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useVibeTheme } from "@/components/theme/ThemeProvider";

export interface Cap2User {
  id: string;
  email: string;
  fullName: string;
  role: string;
  gradeId: number | null;
  avatarUrl: string | null;
  stars: number;
  streakDays: number;
}

interface Cap2ContextValue {
  grade: number;
  setGrade: (grade: number) => void;
  user: Cap2User | null;
  refreshUser: () => void;
  gradeModalOpen: boolean;
  setGradeModalOpen: (open: boolean) => void;
}

const Cap2Context = createContext<Cap2ContextValue>({
  grade: 7,
  setGrade: () => {},
  user: null,
  refreshUser: () => {},
  gradeModalOpen: false,
  setGradeModalOpen: () => {},
});

export function Cap2Provider({ children }: { children: React.ReactNode }) {
  const { setLevel } = useVibeTheme();
  const [grade, setGradeState] = useState<number>(7);
  const [user, setUser] = useState<Cap2User | null>(null);
  const [gradeModalOpen, setGradeModalOpen] = useState(false);

  useEffect(() => {
    setLevel("secondary");
  }, [setLevel]);

  const refreshUser = useCallback(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        const u = (d.user || null) as Cap2User | null;
        setUser(u);
        const saved = window.localStorage.getItem("ddk_cap2_grade");
        if (!saved && u?.gradeId && u.gradeId >= 6 && u.gradeId <= 9) {
          setGradeState(u.gradeId);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paramGrade = Number(params.get("grade") || 0);
    if (paramGrade >= 6 && paramGrade <= 9) {
      setGradeState(paramGrade);
      window.localStorage.setItem("ddk_cap2_grade", String(paramGrade));
    } else {
      const saved = Number(window.localStorage.getItem("ddk_cap2_grade") || 0);
      if (saved >= 6 && saved <= 9) {
        setGradeState(saved);
      }
    }
    refreshUser();
  }, [refreshUser]);

  const setGrade = (next: number) => {
    const clamped = Math.max(6, Math.min(9, next));
    setGradeState(clamped);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("ddk_cap2_grade", String(clamped));
    }
    if (user) {
      fetch("/api/auth/grade", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ grade: clamped }),
      }).catch(() => {});
    }
  };

  return (
    <Cap2Context.Provider
      value={{
        grade,
        setGrade,
        user,
        refreshUser,
        gradeModalOpen,
        setGradeModalOpen,
      }}
    >
      {children}
    </Cap2Context.Provider>
  );
}

export function useCap2() {
  return useContext(Cap2Context);
}
