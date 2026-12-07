import { AnimatePresence, motion } from "motion/react";

// Coral "N new" pill that pops in with a small spring when matches arrive,
// and pops again when the count changes. Respects reduced motion (PageTransition's MotionConfig).
export default function NewBadge({ count }) {
  return (
    <AnimatePresence initial={false}>
      {count > 0 && (
        <motion.span
          key={count}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.6, opacity: 0, transition: { duration: 0.12 } }}
          transition={{ type: "spring", bounce: 0.4, duration: 0.4 }}
          className="tabular inline-block rounded-full bg-red-600 px-1.5 py-px text-[11px] font-semibold text-white"
        >
          {count} new
        </motion.span>
      )}
    </AnimatePresence>
  );
}
