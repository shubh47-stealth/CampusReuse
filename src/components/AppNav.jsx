// App navigation (Phase 4). Replaces the old Navbar in App.jsx; Navbar.jsx is kept unchanged.
// Same destinations and data as before (unread count, admin link, log out), plus:
// an active-page indicator, an account menu, and a bottom tab bar on phones.
import { useEffect, useId, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  BarChart3,
  ChevronDown,
  ClipboardList,
  LogOut,
  MessageCircle,
  Package,
  Plus,
  Recycle,
  Search,
  ShieldCheck,
  ShoppingBag,
  Tag,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useIsAdmin } from "../hooks/useIsAdmin";
import { useChats } from "../hooks/useChats";
import { isUnread } from "../services/chatService";
import { logOut } from "../services/authService";
import { useMatchAlerts } from "./matches/matchAlertsContext";
import ThemeToggle from "./ThemeToggle";

const EASE_OUT = [0.23, 1, 0.32, 1];

// Which section a path belongs to, so child pages keep their parent tab lit
function sectionOf(pathname) {
  if (pathname === "/" || pathname.startsWith("/sell")) return "market";
  if (pathname.startsWith("/lost-found")) return "lostfound";
  if (pathname.startsWith("/messages") || pathname.startsWith("/chat")) return "messages";
  if (pathname.startsWith("/impact")) return "impact";
  if (pathname.startsWith("/my-listings")) return "mine";
  if (pathname.startsWith("/my-reports")) return "myreports";
  if (pathname.startsWith("/admin")) return "admin";
  return null;
}

const matchLabel = (n) => `${n} new possible match${n === 1 ? "" : "es"} for your reports`;

function initials(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return ((parts[0][0] || "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

function UnreadBadge({ count, className = "", label }) {
  return (
    <AnimatePresence>
      {count > 0 && (
        <motion.span
          key="badge"
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.5, opacity: 0, transition: { duration: 0.12 } }}
          transition={{ type: "spring", bounce: 0.35, duration: 0.35 }}
          aria-label={label || `${count} unread conversation${count === 1 ? "" : "s"}`}
          className={`tabular flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-semibold leading-none text-white ring-2 ring-white ${className}`}
        >
          {/* re-keyed so the number pops when it changes, not only when the badge first appears */}
          <motion.span
            key={count}
            initial={{ scale: 0.6 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", bounce: 0.45, duration: 0.35 }}
          >
            {count > 9 ? "9+" : count}
          </motion.span>
        </motion.span>
      )}
    </AnimatePresence>
  );
}

const PRIMARY = [
  { key: "market", to: "/", label: "Marketplace", icon: ShoppingBag, end: true },
  { key: "lostfound", to: "/lost-found", label: "Lost & Found", icon: Search },
  { key: "impact", to: "/impact", label: "Impact", icon: BarChart3 },
];

function DesktopLinks({ section, matchCount = 0 }) {
  return (
    <ul className="hidden items-center gap-1 md:flex">
      {PRIMARY.map((l) => {
        const active = section === l.key;
        return (
          <li key={l.key} className="relative">
            <NavLink
              to={l.to}
              end={l.end}
              aria-current={active ? "page" : undefined}
              className={`relative flex h-16 items-center px-3 text-[15px] font-medium transition-colors duration-150 ${
                active ? "text-gray-900" : "text-gray-500 hover:text-gray-900"
              }`}
            >
              {l.label}
              {l.key === "lostfound" && (
                <UnreadBadge count={matchCount} label={matchLabel(matchCount)} className="ml-1.5 ring-0" />
              )}
              {active && (
                <motion.span
                  layoutId="cr-nav-indicator"
                  className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-emerald-600"
                  transition={{ type: "spring", bounce: 0.15, duration: 0.4 }}
                />
              )}
            </NavLink>
          </li>
        );
      })}
    </ul>
  );
}

function AccountMenu({ name, email, isAdmin, onLogout, section, matchCount = 0 }) {
  const ref = useRef(null);
  const menuId = useId();
  const { pathname } = useLocation();
  // the menu belongs to the page it was opened on, so navigating closes it
  const [openOn, setOpenOn] = useState(null);
  const open = openOn === pathname;
  const setOpen = (v) => setOpenOn((cur) => ((typeof v === "function" ? v(cur === pathname) : v) ? pathname : null));

  // close on outside click and Esc (navigation closes it via openOn)
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && setOpenOn(null);
    const onKey = (e) => e.key === "Escape" && setOpenOn(null);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const itemClass = (active) =>
    `flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm transition-colors duration-100 ${
      active ? "bg-emerald-50 text-emerald-800" : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
    }`;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={menuId}
        aria-haspopup="menu"
        className={`flex items-center gap-2 rounded-full py-1 pl-1 pr-1 transition-colors duration-150 md:pr-2.5 ${
          open || section === "mine" || section === "admin" ? "bg-gray-100" : "hover:bg-gray-100"
        }`}
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-700 text-[13px] font-semibold text-white">
          {initials(name)}
        </span>
        <span className="hidden max-w-[10rem] truncate text-sm font-medium text-gray-800 lg:block">{name}</span>
        <ChevronDown
          className={`hidden h-4 w-4 text-gray-500 transition-transform duration-200 md:block ${open ? "rotate-180" : ""}`}
        />
        <span className="sr-only">Account menu</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={menuId}
            role="menu"
            initial={{ opacity: 0, scale: 0.96, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.1 } }}
            transition={{ duration: 0.16, ease: EASE_OUT }}
            style={{ transformOrigin: "top right" }}
            className="absolute right-0 top-[calc(100%+8px)] z-50 w-64 rounded-xl border border-gray-200 bg-white p-1.5 shadow-[0_12px_32px_-8px_rgba(17,24,39,0.18),0_2px_6px_rgba(17,24,39,0.06)]"
          >
            <div className="px-2.5 pb-2 pt-1.5">
              <p className="truncate text-sm font-semibold text-gray-900">{name}</p>
              {email && <p className="truncate text-xs text-gray-500">{email}</p>}
            </div>
            <div className="my-1 h-px bg-gray-100" />
            <Link role="menuitem" to="/my-listings" className={itemClass(section === "mine")}>
              <Package className="h-4 w-4" strokeWidth={1.75} />
              My listings
            </Link>
            <Link role="menuitem" to="/my-reports" className={itemClass(section === "myreports")}>
              <ClipboardList className="h-4 w-4" strokeWidth={1.75} />
              My reports
              <UnreadBadge count={matchCount} label={matchLabel(matchCount)} className="ml-auto ring-0" />
            </Link>
            {isAdmin && (
              <Link role="menuitem" to="/admin" className={itemClass(section === "admin")}>
                <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
                Admin
              </Link>
            )}
            <div className="my-1 h-px bg-gray-100" />
            <button role="menuitem" type="button" onClick={onLogout} className={`${itemClass(false)} hover:!bg-red-50 hover:!text-red-700`}>
              <LogOut className="h-4 w-4" strokeWidth={1.75} />
              Log out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MobileTabBar({ section, unreadCount, matchCount = 0 }) {
  const { pathname } = useLocation();
  const [postOpenOn, setPostOpenOn] = useState(null);
  const postOpen = postOpenOn === pathname;
  const setPostOpen = (v) =>
    setPostOpenOn((cur) => ((typeof v === "function" ? v(cur === pathname) : v) ? pathname : null));

  const tab = (key, to, label, Icon, extra) => {
    const active = section === key;
    return (
      <Link
        to={to}
        aria-current={active ? "page" : undefined}
        className={`relative flex flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors duration-150 ${
          active ? "text-emerald-700" : "text-gray-500"
        }`}
      >
        <span className="relative">
          <Icon className="h-[22px] w-[22px]" strokeWidth={active ? 2.1 : 1.75} />
          {extra}
        </span>
        {label}
      </Link>
    );
  };

  return (
    <>
      <AnimatePresence>
        {postOpen && (
          <>
            <motion.button
              type="button"
              aria-label="Close"
              onClick={() => setPostOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 z-40 bg-gray-900/25 md:hidden"
            />
            <motion.div
              role="dialog"
              aria-label="Post something"
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 12, opacity: 0, transition: { duration: 0.12 } }}
              transition={{ duration: 0.22, ease: EASE_OUT }}
              className="fixed inset-x-3 z-50 rounded-2xl border border-gray-200 bg-white p-2 shadow-[0_16px_40px_-12px_rgba(17,24,39,0.3)] md:hidden"
              style={{ bottom: "calc(4.5rem + env(safe-area-inset-bottom))" }}
            >
              <Link to="/sell" className="flex items-center gap-3 rounded-xl px-3 py-3 active:bg-gray-100">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                  <Tag className="h-5 w-5" strokeWidth={1.75} />
                </span>
                <span>
                  <span className="block font-semibold text-gray-900">Sell, swap or give away</span>
                  <span className="block text-sm text-gray-500">List an item on the Marketplace</span>
                </span>
              </Link>
              <Link to="/lost-found/new" className="flex items-center gap-3 rounded-xl px-3 py-3 active:bg-gray-100">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                  <Search className="h-5 w-5" strokeWidth={1.75} />
                </span>
                <span>
                  <span className="block font-semibold text-gray-900">Report lost or found</span>
                  <span className="block text-sm text-gray-500">Post it on Lost &amp; Found</span>
                </span>
              </Link>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <nav
        aria-label="Primary"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-gray-50 md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="flex h-16 items-stretch">
          {tab("market", "/", "Market", ShoppingBag)}
          {tab("lostfound", "/lost-found", "Lost & Found", Search, <UnreadBadge count={matchCount} label={matchLabel(matchCount)} className="absolute -right-2.5 -top-1.5" />)}
          <div className="flex flex-1 items-center justify-center">
            <button
              type="button"
              onClick={() => setPostOpen((o) => !o)}
              aria-expanded={postOpen}
              aria-label={postOpen ? "Close post menu" : "Post something"}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-700 text-white transition-transform duration-150 active:scale-95"
            >
              <motion.span animate={{ rotate: postOpen ? 45 : 0 }} transition={{ duration: 0.2, ease: EASE_OUT }}>
                <Plus className="h-6 w-6" strokeWidth={2.25} />
              </motion.span>
            </button>
          </div>
          {tab("messages", "/messages", "Messages", MessageCircle, <UnreadBadge count={unreadCount} className="absolute -right-2.5 -top-1.5" />)}
          {tab("impact", "/impact", "Impact", BarChart3)}
        </div>
      </nav>
    </>
  );
}

export default function AppNav() {
  const { currentUser, profile } = useAuth();
  const { chats } = useChats();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { isAdmin } = useIsAdmin(currentUser?.uid);
  const { totalNew: matchCount } = useMatchAlerts();

  const unreadCount = currentUser ? chats.filter((c) => isUnread(c, currentUser.uid)).length : 0;
  const section = sectionOf(pathname);
  // the chat screen has its own composer at the bottom, so the tab bar steps aside there
  const showTabBar = Boolean(currentUser) && !pathname.startsWith("/chat/");

  useEffect(() => {
    document.body.dataset.tabbar = showTabBar ? "on" : "off";
    return () => {
      delete document.body.dataset.tabbar;
    };
  }, [showTabBar]);

  async function handleLogout() {
    await logOut();
    navigate("/login");
  }

  // The landing page (logged-out "/") has its own navigation
  if (!currentUser && pathname === "/") return null;

  const name = profile?.fullName || currentUser?.displayName || currentUser?.email;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-gray-50">
        <nav aria-label="Main" className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6 md:h-16">
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2 text-[17px] font-semibold tracking-[-0.01em] text-gray-900">
              <Recycle className="h-6 w-6 text-emerald-600" strokeWidth={2} />
              CampusReuse
            </Link>
            {currentUser && <DesktopLinks section={section} matchCount={matchCount} />}
          </div>

          {currentUser ? (
            <div className="flex items-center gap-1 sm:gap-2">
              <ThemeToggle />
              <NavLink
                to="/messages"
                aria-current={section === "messages" ? "page" : undefined}
                className={`relative hidden h-9 items-center gap-1.5 rounded-lg px-2.5 text-[15px] font-medium transition-colors duration-150 md:flex ${
                  section === "messages" ? "bg-gray-100 text-gray-900" : "text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                }`}
              >
                <MessageCircle className="h-5 w-5" strokeWidth={1.75} />
                Messages
                <UnreadBadge count={unreadCount} className="ring-0" />
              </NavLink>
              <AccountMenu
                name={name}
                email={currentUser.email}
                isAdmin={isAdmin}
                onLogout={handleLogout}
                section={section}
                matchCount={matchCount}
              />
            </div>
          ) : (
            <div className="flex items-center gap-1 text-[15px]">
              <ThemeToggle />
              <Link to="/login" className="rounded-lg px-3 py-2 font-medium text-gray-700 transition-colors hover:text-gray-900">
                Log in
              </Link>
              <Link
                to="/signup"
                className="rounded-lg border border-emerald-800 bg-emerald-700 px-3.5 py-2 font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-emerald-800 active:scale-[0.98]"
              >
                Sign up
              </Link>
            </div>
          )}
        </nav>
      </header>

      {showTabBar && <MobileTabBar section={section} unreadCount={unreadCount} matchCount={matchCount} />}
    </>
  );
}

