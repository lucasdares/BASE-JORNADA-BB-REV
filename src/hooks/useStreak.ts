import { useEffect, useState } from "react";
import { daysBetween, readStorage, todayKey, writeStorage } from "../lib/storage";

type Streak = {
  count: number;
  lastDate: string | null;
};

const KEY = "bb_study_streak_v1";

function touchStreak(): Streak {
  const today = todayKey();
  const streak = readStorage<Streak>(KEY, { count: 0, lastDate: null });
  if (streak.lastDate === today) return streak;
  const next = {
    count: streak.lastDate && daysBetween(streak.lastDate, today) === 1 ? streak.count + 1 : 1,
    lastDate: today,
  };
  writeStorage(KEY, next);
  return next;
}

export function useStreak() {
  const [streak, setStreak] = useState(touchStreak);

  useEffect(() => {
    const onFocus = () => setStreak(touchStreak());
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  return streak;
}
