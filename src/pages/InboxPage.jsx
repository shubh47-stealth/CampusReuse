import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MessageCircle, Package, Search } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useChats } from "../hooks/useChats";
import { getOtherUid, isUnread } from "../services/chatService";
import { getPublicProfile } from "../services/profileService";
import { readChatSubject } from "../services/chatContextService";
import { initials } from "../components/market/marketMeta";
import { Skeleton } from "../components/Skeleton";

function formatTime(stamp) {
  if (!stamp) return "";
  const date = stamp.toDate();
  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();
  return sameDay
    ? date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
    : date.toLocaleDateString([], { day: "numeric", month: "short" });
}

export default function InboxPage() {
  const { currentUser } = useAuth();
  const { chats, loading } = useChats();
  const [profiles, setProfiles] = useState({});

  // Look up the other person's name for each conversation
  useEffect(() => {
    let cancelled = false;
    const missing = chats
      .map((c) => getOtherUid(c, currentUser.uid))
      .filter((uid) => uid && !(uid in profiles));

    missing.forEach(async (uid) => {
      const p = await getPublicProfile(uid);
      if (!cancelled) setProfiles((prev) => ({ ...prev, [uid]: p }));
    });

    return () => {
      cancelled = true;
    };
  }, [chats, currentUser.uid, profiles]);

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-semibold text-gray-900 mb-1">Messages</h1>
      <p className="text-sm text-gray-500 mb-6">Your conversations with other students</p>

      {loading ? (
        <div role="status" aria-label="Loading conversations" className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-3 border-b border-gray-100 px-4 py-3 last:border-0">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-3.5 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : chats.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50">
            <MessageCircle className="h-6 w-6 text-emerald-700" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-semibold text-gray-900">No conversations yet</h2>
          <p className="mt-1 max-w-sm text-sm text-gray-500">
            Message a seller from the Marketplace, or reply to a Lost &amp; Found report.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Link
              to="/"
              className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition-[background-color,transform] duration-150 ease-out hover:bg-emerald-800 active:scale-[0.97]"
            >
              Browse the Marketplace
            </Link>
            <Link
              to="/lost-found"
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-[background-color,transform] duration-150 ease-out hover:bg-gray-50 active:scale-[0.97]"
            >
              Lost &amp; Found
            </Link>
          </div>
        </div>
      ) : (
        <ul className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)] divide-y divide-gray-100">
          {chats.map((chat) => {
            const otherUid = getOtherUid(chat, currentUser.uid);
            const profile = profiles[otherUid];
            const unread = isUnread(chat, currentUser.uid);
            const mine = chat.lastMessage.senderId === currentUser.uid;
            // What the chat is about, if this device opened it from a listing or report
            const about = readChatSubject(currentUser.uid, otherUid);
            const AboutIcon = about?.kind === "report" ? Search : Package;

            return (
              <li key={chat.id}>
                <Link
                  to={`/chat/${otherUid}`}
                  className="flex items-center gap-3 px-4 py-3 transition-colors duration-150 hover:bg-gray-50"
                >
                  <div
                    aria-hidden="true"
                    className="h-10 w-10 shrink-0 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center text-sm font-semibold"
                  >
                    {profile?.fullName ? initials(profile.fullName) : ""}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className={`truncate ${unread ? "font-semibold text-gray-900" : "font-medium text-gray-800"}`}>
                        {profile?.fullName || "Student"}
                      </span>
                      <span className={`shrink-0 text-xs ${unread ? "font-medium text-emerald-800" : "text-gray-500"}`}>
                        {formatTime(chat.lastMessageAt)}
                      </span>
                    </div>
                    {about?.title && (
                      <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-gray-500">
                        <AboutIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span className="truncate">{about.title}</span>
                      </p>
                    )}
                    <p className={`mt-0.5 text-sm truncate ${unread ? "text-gray-900 font-medium" : "text-gray-500"}`}>
                      {mine ? "You: " : ""}
                      {chat.lastMessage.text}
                    </p>
                  </div>

                  {unread && (
                    <span aria-label="Unread" className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-600" />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
