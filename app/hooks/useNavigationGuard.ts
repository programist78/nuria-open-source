import { useCallback, useRef } from "react";

const NAVIGATION_COOLDOWN_MS = 500;

export function useNavigationGuard<Args extends unknown[], Result>(
  navigate: (...args: Args) => Result
): (...args: Args) => Result | undefined {
  const navigateRef = useRef(navigate);
  const pending = useRef(false);
  const cooldownUntil = useRef(0);
  navigateRef.current = navigate;

  return useCallback((...args: Args) => {
    if (pending.current || Date.now() < cooldownUntil.current) return;

    pending.current = true;
    const release = () => {
      cooldownUntil.current = Date.now() + NAVIGATION_COOLDOWN_MS;
      pending.current = false;
    };

    try {
      const result = navigateRef.current(...args);
      if (result instanceof Promise) {
        void result.then(release, release);
      } else {
        release();
      }
      return result;
    } catch (error) {
      pending.current = false;
      throw error;
    }
  }, []);
}
