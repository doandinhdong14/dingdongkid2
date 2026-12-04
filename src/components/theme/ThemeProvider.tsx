"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { EducationLevel } from "@/types/curriculum";

interface ThemeContextValue {
  level: EducationLevel;
  setLevel: (level: EducationLevel) => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  level: "primary",
  setLevel: () => {},
  soundEnabled: true,
  setSoundEnabled: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [level, setLevelState] = useState<EducationLevel>("primary");
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  useEffect(() => {
    const saved = window.localStorage.getItem("ddk_education_level");
    if (saved === "primary" || saved === "secondary") {
      setLevelState(saved);
    }
  }, []);

  const setLevel = (next: EducationLevel) => {
    setLevelState(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("ddk_education_level", next);
    }
  };

  return (
    <ThemeContext.Provider
      value={{ level, setLevel, soundEnabled, setSoundEnabled }}
    >
      <div data-theme={level} className="ddk-theme-root min-h-screen">
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

export function useVibeTheme() {
  return useContext(ThemeContext);
}
