// Undo for actions the database treats as final (marking an item sold or a report returned).
// The security rules don't allow reversing those, so instead of writing straight away we
// wait a few seconds with an "Undo" button, and only then save.
// The save still happens if the page changes or the tab is hidden before the delay ends.
import { useCallback, useEffect, useRef, useState } from "react";

export const UNDO_DELAY_MS = 6000;

export function useUndoable(commit, { delay = UNDO_DELAY_MS, onError } = {}) {
  const [pending, setPending] = useState(false);
  const timer = useRef(null);
  const commitRef = useRef(commit);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    commitRef.current = commit;
    onErrorRef.current = onError;
  });

  const run = useCallback(async () => {
    if (!timer.current) return;
    clearTimeout(timer.current);
    timer.current = null;
    try {
      await commitRef.current();
      setPending(false);
    } catch (err) {
      console.error(err);
      setPending(false);
      onErrorRef.current?.(err);
    }
  }, []);

  const start = useCallback(() => {
    if (timer.current) return;
    setPending(true);
    timer.current = setTimeout(run, delay);
  }, [delay, run]);

  const undo = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = null;
    setPending(false);
  }, []);

  // Save immediately when leaving the page or hiding the tab, so nothing is lost
  useEffect(() => {
    const flush = () => {
      if (document.visibilityState === "hidden") run();
    };
    document.addEventListener("visibilitychange", flush);
    window.addEventListener("pagehide", run);
    return () => {
      document.removeEventListener("visibilitychange", flush);
      window.removeEventListener("pagehide", run);
      run();
    };
  }, [run]);

  return { pending, start, undo };
}

// The same idea for a list of rows: schedule(key, commit) waits, cancel(key) undoes.
// `pendingKeys` holds the keys still waiting. Anything pending is saved on leaving the page.
export function useUndoQueue({ delay = UNDO_DELAY_MS, onError } = {}) {
  const [pendingKeys, setPendingKeys] = useState(() => new Set());
  const jobs = useRef(new Map()); // key -> { timer, commit }
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onErrorRef.current = onError;
  });

  const drop = useCallback((key) => {
    setPendingKeys((prev) => {
      const next = new Set(prev);
      next.delete(key);
      return next;
    });
  }, []);

  const runKey = useCallback(
    async (key) => {
      const job = jobs.current.get(key);
      if (!job) return;
      clearTimeout(job.timer);
      jobs.current.delete(key);
      try {
        await job.commit();
      } catch (err) {
        console.error(err);
        onErrorRef.current?.(err);
      }
      drop(key);
    },
    [drop]
  );

  const schedule = useCallback(
    (key, commit) => {
      if (jobs.current.has(key)) return;
      jobs.current.set(key, { commit, timer: setTimeout(() => runKey(key), delay) });
      setPendingKeys((prev) => new Set(prev).add(key));
    },
    [delay, runKey]
  );

  const cancel = useCallback(
    (key) => {
      const job = jobs.current.get(key);
      if (job) clearTimeout(job.timer);
      jobs.current.delete(key);
      drop(key);
    },
    [drop]
  );

  useEffect(() => {
    const flushAll = () => [...jobs.current.keys()].forEach(runKey);
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flushAll();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flushAll);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flushAll);
      flushAll();
    };
  }, [runKey]);

  return { pendingKeys, schedule, cancel };
}
