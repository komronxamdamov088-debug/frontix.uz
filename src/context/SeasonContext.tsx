import { createContext, useContext, useState, type ReactNode } from "react";
import { getSeason, type Season } from "@/lib/season";

interface SeasonContextValue extends Season {
  /** The visitor hasn't switched the decor off. */
  enabled: boolean;
  /** Snow, footer landscape (whole winter). */
  showWinter: boolean;
  /** Garland, hat, greeting (New Year period only). */
  showNewYear: boolean;
  toggleSeason: () => void;
}

const STORAGE_KEY = "frontix-season";
const SeasonContext = createContext<SeasonContextValue | undefined>(undefined);

export function SeasonProvider({ children }: { children: ReactNode }) {
  const [season] = useState(() => getSeason());
  const [enabled, setEnabled] = useState(() => window.localStorage.getItem(STORAGE_KEY) !== "off");

  const toggleSeason = () => {
    window.localStorage.setItem(STORAGE_KEY, enabled ? "off" : "on");
    setEnabled(!enabled);
  };

  return (
    <SeasonContext.Provider
      value={{
        ...season,
        enabled,
        showWinter: enabled && season.phase !== "off",
        showNewYear: enabled && season.phase === "newyear",
        toggleSeason,
      }}
    >
      {children}
    </SeasonContext.Provider>
  );
}

export function useSeason() {
  const ctx = useContext(SeasonContext);
  if (!ctx) throw new Error("useSeason must be used within a SeasonProvider");
  return ctx;
}
