// Small notification toasts: bottom of the screen, above the phone tab bar.
// Used for confirmations ("Report posted"), new-match alerts and undo prompts.
import { useCallback, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, CircleAlert, Info, X } from "lucide-react";
import { ToastContext } from "./toastContext";

const ICONS = { success: CheckCircle2, info: Info, error: CircleAlert };
const ICON_COLORS = { success: "text-emerald-400", info: "text-sky-300", error: "text-red-400" };

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());
  const nextId = useRef(1);

  const dismiss = useCallback((id) => {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    ({ message, tone = "success", action, duration = 4000 }) => {
      const id = nextId.current++;
      // Keep at most three on screen
      setToasts((list) => [...list.slice(-2), { id, message, tone, action }]);
      timers.current.set(id, setTimeout(() => dismiss(id), duration));
      return id;
    },
    [dismiss]
  );

  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-[60] flex flex-col items-center gap-2 px-4 md:bottom-6"
      >
        <AnimatePresence initial={false}>
          {toasts.map((t) => {
            const Icon = ICONS[t.tone] || Info;
            return (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.15 } }}
                transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                role={t.tone === "error" ? "alert" : "status"}
                className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-xl bg-gray-900 py-2.5 pl-3.5 pr-2 text-sm text-white shadow-lg"
              >
                <Icon className={`h-4 w-4 shrink-0 ${ICON_COLORS[t.tone] || ""}`} aria-hidden="true" />
                <p className="min-w-0 flex-1">{t.message}</p>
                {t.action && (
                  <button
                    type="button"
                    onClick={() => {
                      t.action.onClick();
                      dismiss(t.id);
                    }}
                    className="shrink-0 rounded-md px-2.5 py-1 font-semibold text-emerald-300 transition-[background-color,transform] duration-150 ease-out hover:bg-white/10 active:scale-[0.97]"
                  >
                    {t.action.label}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => dismiss(t.id)}
                  aria-label="Dismiss"
                  className="shrink-0 rounded-md p-1 text-gray-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
