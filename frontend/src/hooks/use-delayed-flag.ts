import { useEffect, useState } from 'react';

export function useDelayedFlag(active: boolean, delayMs = 5000): boolean {
  const [delayed, setDelayed] = useState(false);

  useEffect(() => {
    if (!active) {
      const resetTimer = window.setTimeout(() => setDelayed(false), 0);
      return () => window.clearTimeout(resetTimer);
    }

    const timer = window.setTimeout(() => setDelayed(true), delayMs);
    return () => window.clearTimeout(timer);
  }, [active, delayMs]);

  return delayed;
}
