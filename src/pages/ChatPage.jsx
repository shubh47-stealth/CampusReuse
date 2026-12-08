import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Send } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  ensureChat,
  markChatRead,
  sendMessage,
  subscribeToMessages,
} from "../services/chatService";
import { getPublicProfile } from "../services/profileService";
import { readChatSubject, saveChatSubject } from "../services/chatContextService";
import ChatSubjectCard from "../components/ChatSubjectCard";
import MessageList from "../components/chat/MessageList";
import { initials } from "../components/market/marketMeta";

export default function ChatPage() {
  const { otherUid } = useParams();
  const { currentUser } = useAuth();

  const [chatId, setChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [otherProfile, setOtherProfile] = useState(null);
  const bottomRef = useRef(null);

  // Which listing or report this chat is about: from the link (?item= / ?report=),
  // otherwise the last one remembered on this device for this person
  const [searchParams] = useSearchParams();
  const linked = searchParams.get("item")
    ? { kind: "item", id: searchParams.get("item") }
    : searchParams.get("report")
      ? { kind: "report", id: searchParams.get("report") }
      : null;
  const subject = linked || (currentUser ? readChatSubject(currentUser.uid, otherUid) : null);
  const linkedKey = linked ? `${linked.kind}:${linked.id}` : "";
  useEffect(() => {
    if (!currentUser || !linkedKey) return;
    const [kind, id] = linkedKey.split(":");
    const prev = readChatSubject(currentUser.uid, otherUid);
    const title = prev && prev.kind === kind && prev.id === id ? prev.title : undefined;
    saveChatSubject(currentUser.uid, otherUid, { kind, id, title });
  }, [currentUser, otherUid, linkedKey]);

  useEffect(() => {
    if (!currentUser || otherUid === currentUser.uid) return;

    let unsubscribe = null;
    let cancelled = false;

    (async () => {
      try {
        const id = await ensureChat(currentUser.uid, otherUid);
        if (cancelled) return;
        setChatId(id);
        unsubscribe = subscribeToMessages(
          id,
          setMessages,
          (err) => {
            console.error("Chat listener error:", err);
            setError("Could not load messages.");
          }
        );
      } catch (err) {
        console.error(err);
        setError("Could not open this chat.");
      }
    })();

    return () => {
      cancelled = true;
      if (unsubscribe) unsubscribe();
    };
  }, [currentUser, otherUid]);

  // Show the other person's name instead of their id
  useEffect(() => {
    let cancelled = false;
    getPublicProfile(otherUid).then((p) => {
      if (!cancelled) setOtherProfile(p);
    });
    return () => {
      cancelled = true;
    };
  }, [otherUid]);

  // Mark the conversation as read while it's open and the latest message is theirs
  useEffect(() => {
    if (!chatId || !currentUser || messages.length === 0) return;
    const last = messages[messages.length - 1];
    if (last.senderId !== currentUser.uid) {
      markChatRead(chatId, currentUser.uid).catch((err) => console.error(err));
    }
  }, [chatId, messages, currentUser]);

  // Keep the newest message in view: jump there on open, glide for new messages after that
  const scrolledOnce = useRef(false);
  useEffect(() => {
    if (messages.length === 0) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    bottomRef.current?.scrollIntoView({
      behavior: scrolledOnce.current && !reduce ? "smooth" : "auto",
      block: "end",
    });
    scrolledOnce.current = true;
  }, [messages]);

  async function handleSend(e) {
    e.preventDefault();
    if (!chatId || !text.trim()) return;
    const toSend = text;
    setText("");
    try {
      await sendMessage(chatId, currentUser.uid, toSend);
    } catch (err) {
      console.error(err);
      setError("Message failed to send.");
      setText(toSend);
    }
  }

  if (otherUid === currentUser?.uid) {
    return <div className="p-6 text-gray-600">You can't chat with yourself.</div>;
  }

  const name = otherProfile?.fullName;

  return (
    // Fills the screen under the top bar (the phone tab bar is hidden on chats)
    <div className="mx-auto flex h-[calc(100dvh-4rem)] max-w-2xl flex-col md:px-4 md:py-6">
      <div className="flex min-h-0 flex-1 flex-col bg-white md:rounded-2xl md:border md:border-gray-200/80 md:shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div className="flex items-center gap-3 border-b border-gray-200 px-3 py-2.5 md:px-4">
          <Link
            to="/messages"
            aria-label="Back to messages"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-semibold text-emerald-800"
          >
            {name ? initials(name) : ""}
          </span>
          <h1 className="min-w-0 truncate font-semibold text-gray-900">{name || "Chat"}</h1>
        </div>

        {subject && (
          <ChatSubjectCard
            kind={subject.kind}
            id={subject.id}
            showSuggestion={messages.length === 0 && !text}
            onSuggest={setText}
            onLoaded={(title) => currentUser && saveChatSubject(currentUser.uid, otherUid, { kind: subject.kind, id: subject.id, title })}
          />
        )}

        {error && (
          <div role="alert" className="mx-4 mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4">
          {messages.length === 0 && !error ? (
            <div className="mt-10 text-center">
              <p className="text-sm font-medium text-gray-700">No messages yet</p>
              <p className="mt-1 text-sm text-gray-500">
                Agree on a time and a spot on campus to hand it over
              </p>
            </div>
          ) : (
            <MessageList messages={messages} myUid={currentUser.uid} />
          )}
          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={handleSend}
          className="flex items-center gap-2 border-t border-gray-200 p-3"
          style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
        >
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Message"
            aria-label="Message"
            className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2 text-base focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 sm:text-sm"
          />
          <button
            type="submit"
            disabled={!chatId || !text.trim()}
            aria-label="Send message"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-700 text-white transition-[background-color,transform] duration-150 ease-out hover:bg-emerald-800 active:scale-[0.95] disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500 disabled:active:scale-100"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
