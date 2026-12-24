import { useEffect } from "react";

// Runs `task` now and then every `delay` ms, never overlapping, and rests while the
// browser tab is hidden. `task` must not change between renders.
export default function usePolling(task, delay) {
  useEffect(() => {
    let timer;
    let stopped = false;
    async function run(first) {
      if (first || !document.hidden) await task();
      if (!stopped) timer = setTimeout(run, delay);
    }
    run(true);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [task, delay]);
}
