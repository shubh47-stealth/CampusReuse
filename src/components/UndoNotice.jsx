// Shown on a card while a final action (sold / returned) waits to be saved.
// The bar empties over the undo window; pressing Undo cancels the save.
import { motion } from "motion/react";
import { Undo2 } from "lucide-react";
import { UNDO_DELAY_MS } from "../hooks/useUndoable";

export default function UndoNotice({ label, onUndo }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
      role="status"
      className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-white/90 px-4 text-center backdrop-blur-[2px]"
    >
      <p className="text-sm font-medium text-gray-900">{label}</p>
      <button
        type="button"
        onClick={onUndo}
        className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3.5 py-1.5 text-sm font-medium text-gray-800 transition-[background-color,transform] duration-150 ease-out hover:bg-gray-50 active:scale-[0.97]"
      >
        <Undo2 className="h-4 w-4" aria-hidden="true" />
        Undo
      </button>
      <div className="absolute inset-x-0 bottom-0 h-1 bg-gray-100">
        <motion.div
          className="h-full origin-left bg-emerald-600"
          initial={{ scaleX: 1 }}
          animate={{ scaleX: 0 }}
          transition={{ duration: UNDO_DELAY_MS / 1000, ease: "linear" }}
        />
      </div>
    </motion.div>
  );
}
