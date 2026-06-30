import { useLocalStorage } from "./useLocalStorage";

export function useProgress(key = "bbProgresso") {
  const [progress, setProgress] = useLocalStorage<Record<string, boolean>>(key, {});

  function toggle(id: string) {
    setProgress((current) => ({ ...current, [id]: !current[id] }));
  }

  function reset() {
    setProgress({});
  }

  return { progress, toggle, reset };
}
