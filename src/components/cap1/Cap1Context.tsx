"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export interface Cap1User {
  id: string;
  email: string;
  fullName: string;
  role: string;
  gradeId: number | null;
  avatarUrl: string | null;
  stars: number;
  streakDays: number;
}

interface Cap1ContextValue {
  grade: number;
  setGrade: (g: number) => void;
  user: Cap1User | null;
  refreshUser: () => void;
  gradeModalOpen: boolean;
  setGradeModalOpen: (open: boolean) => void;
}

const Cap1Context = createContext<Cap1ContextValue>({
  grade: 3,
  setGrade: () => {},
  user: null,
  refreshUser: () => {},
  gradeModalOpen: false,
  setGradeModalOpen: () => {},
});

const STORAGE_KEY = "ddk_cap1_grade";

export function Cap1Provider({ children }: { children: React.ReactNode }) {
  const [grade, setGradeState] = useState<number>(3);
  const [user, setUser] = useState<Cap1User | null>(null);
  const [gradeModalOpen, setGradeModalOpen] = useState(false);

  const refreshUser = useCallback(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        const u: Cap1User | null = d.user || null;
        setUser(u);
        if (u?.gradeId && u.gradeId >= 1 && u.gradeId <= 5) {
          const saved = window.localStorage.getItem(STORAGE_KEY);
          if (!saved) {
            setGradeState(u.gradeId);
          }
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const saved = Number(window.localStorage.getItem(STORAGE_KEY) || "0");
    if (saved >= 1 && saved <= 5) {
      setGradeState(saved);
    }
    refreshUser();
  }, [refreshUser]);

  const setGrade = useCallback(
    (g: number) => {
      const clamped = Math.max(1, Math.min(5, g));
      setGradeState(clamped);
      window.localStorage.setItem(STORAGE_KEY, String(clamped));
      if (user) {
        fetch("/api/auth/grade", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ gradeId: clamped }),
        }).catch(() => {});
      }
    },
    [user]
  );

  return (
    <Cap1Context.Provider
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
    </Cap1Context.Provider>
  );
}

export function useCap1() {
  return useContext(Cap1Context);
}
