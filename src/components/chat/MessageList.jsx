import { useState } from "react";
import { motion } from "motion/react";

// Messages with day dividers ("Today", "Yesterday", "6 Dec"), consecutive messages from the
// same person grouped, and the time shown once under each group.
const GROUP_GAP_MS = 5 * 60 * 1000;

function toDate(stamp) {
  // A message that's still sending has createdAt == null until the server confirms it
  return stamp?.toDate ? stamp.toDate() : new Date();
}

function dayLabel(date) {
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: date.getFullYear() === today.getFullYear() ? undefined : "numeric",
  });
}

const timeLabel = (date) => date.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });

// [{ day, groups: [{ mine, time, messages: [] }] }]
function arrange(messages, myUid) {
  const days = [];
  for (const m of messages) {
    const date = toDate(m.createdAt);
    const day = date.toDateString();
    let d = days[days.length - 1];
    if (!d || d.key !== day) {
      d = { key: day, label: dayLabel(date), groups: [] };
      days.push(d);
    }
    const mine = m.senderId === myUid;
    const g = d.groups[d.groups.length - 1];
    if (g && g.mine === mine && date - g.last <= GROUP_GAP_MS) {
      g.messages.push(m);
      g.last = date;
    } else {
      d.groups.push({ mine, last: date, messages: [m] });
    }
  }
  return days;
}

export default function MessageList({ messages, myUid }) {
  const days = arrange(messages, myUid);
  // Messages already here when the chat opens stay still; only ones that arrive later rise in
  const [initialIds] = useState(() => new Set(messages.map((m) => m.id)));
  return (
    <div className="space-y-4">
      {days.map((d) => (
        <section key={d.key} aria-label={d.label} className="space-y-3">
          <div className="flex items-center gap-3 py-1" aria-hidden="true">
            <span className="h-px flex-1 bg-gray-200" />
            <span className="text-xs font-medium text-gray-500">{d.label}</span>
            <span className="h-px flex-1 bg-gray-200" />
          </div>
          {d.groups.map((g) => (
            <div key={g.messages[0].id} className={`flex flex-col gap-1 ${g.mine ? "items-end" : "items-start"}`}>
              {g.messages.map((m, i) => {
                const last = i === g.messages.length - 1;
                return (
                  <motion.div
                    key={m.id}
                    initial={initialIds.has(m.id) ? false : { opacity: 0, y: 10, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
                    style={{ transformOrigin: g.mine ? "bottom right" : "bottom left" }}
                    className={`max-w-[80%] break-words px-3 py-2 text-sm leading-relaxed sm:max-w-[70%] ${
                      g.mine
                        ? `rounded-2xl bg-emerald-700 text-white ${last ? "rounded-br-md" : ""}`
                        : `rounded-2xl bg-gray-100 text-gray-900 ${last ? "rounded-bl-md" : ""}`
                    }`}
                  >
                    {m.text}
                  </motion.div>
                );
              })}
              <span className="px-1 text-[11px] text-gray-500">
                {g.messages[g.messages.length - 1].createdAt ? timeLabel(g.last) : "Sending…"}
              </span>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
