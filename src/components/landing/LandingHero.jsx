import { Suspense, lazy, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Mail, MousePointerClick, X } from "lucide-react";
import { SPOTS } from "./spots";
import { COLLEGE_DOMAIN } from "../../config/college";
import SceneFallback from "./SceneFallback";
import { SCENE_THEME as theme } from "./sceneTheme";

const CampusScene = lazy(() => import("./CampusScene"));

const EASE_OUT = [0.23, 1, 0.32, 1];

function useMediaQuery(query) {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false
  );
}

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

function SpotCard({ spot, onClose }) {
  const Icon = spot.icon;
  return (
    <motion.div
      key={spot.id}
      initial={{ opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 6, scale: 0.98, transition: { duration: 0.14, ease: "easeIn" } }}
      transition={{ duration: 0.28, ease: EASE_OUT }}
      style={{ transformOrigin: "bottom center" }}
      className="pointer-events-auto w-full rounded-2xl border border-gray-200/80 bg-white p-5 shadow-[0_12px_32px_-12px_rgba(6,78,59,0.25),0_2px_6px_rgba(17,24,39,0.06)]"
      role="region"
      aria-live="polite"
      aria-label={spot.label}
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
          <Icon className="h-5 w-5" strokeWidth={1.75} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-[17px] font-semibold leading-snug text-gray-900">{spot.label}</h3>
          <p className="text-sm text-gray-500">{spot.where}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="-mr-1.5 -mt-1.5 flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <p className="mt-3 text-[15px] leading-relaxed text-gray-700">{spot.body}</p>
      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        {spot.modes.map((m) => (
          <span key={m} className="rounded-md bg-gray-100 px-2 py-1 text-xs font-medium text-gray-700">
            {m}
          </span>
        ))}
        <Link
          to="/signup"
          className="group ml-auto inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
        >
          Join to browse
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </motion.div>
  );
}

function ChipRow({ focus, setFocus, hovered, setHovered, scroll }) {
  return (
    <div
      className={`cr-chip-row pointer-events-auto flex gap-1.5 ${
        scroll ? "-mx-4 overflow-x-auto px-4 pb-1 md:-mx-8 md:px-8" : "flex-wrap justify-center"
      }`}
      role="group"
      aria-label="Explore what's on CampusReuse"
    >
      {SPOTS.map((s) => {
        const Icon = s.icon;
        const active = focus === s.id;
        const lit = !active && hovered === `spot:${s.id}`;
        return (
          <button
            key={s.id}
            type="button"
            aria-pressed={active}
            onClick={() => setFocus(active ? null : s.id)}
            onPointerEnter={() => setHovered(`spot:${s.id}`)}
            onPointerLeave={() => setHovered(null)}
            onFocus={() => setHovered(`spot:${s.id}`)}
            onBlur={() => setHovered(null)}
            className={`relative flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition-[color,border-color,background-color] duration-150 active:scale-[0.97] ${
              active
                ? "border-emerald-700 text-white"
                : lit
                  ? "border-emerald-300 bg-white text-emerald-800"
                  : "border-gray-200 bg-white/90 text-gray-700 hover:border-gray-300 hover:text-gray-900"
            }`}
          >
            {active && (
              <motion.span
                layoutId="cr-chip-pill"
                className="absolute inset-0 rounded-full bg-emerald-700"
                transition={{ type: "spring", bounce: 0.18, duration: 0.45 }}
              />
            )}
            <Icon className="relative h-4 w-4" strokeWidth={1.75} />
            <span className="relative whitespace-nowrap">{s.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default function LandingHero() {
  const [focus, setFocus] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [inView, setInView] = useState(true);
  const [webgl] = useState(hasWebGL);
  const compact = useMediaQuery("(max-width: 1023px)");
  const reduced = Boolean(useReducedMotion());
  const sceneRef = useRef(null);

  const spot = SPOTS.find((s) => s.id === focus);
  const college = COLLEGE_DOMAIN.split(".")[0].toUpperCase();

  // pause rendering once the hero scrolls out of view
  useEffect(() => {
    const el = sceneRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.02 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setFocus(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const scene = webgl ? (
    <Suspense fallback={<div className="absolute inset-0" style={{ background: theme.bg }} />}>
      <CampusScene
        focus={focus}
        onSelect={setFocus}
        onClear={() => setFocus(null)}
        compact={compact}
        reduced={reduced}
        active={inView}
        hovered={hovered}
        setHovered={setHovered}
        theme={theme}
      />
    </Suspense>
  ) : (
    <SceneFallback focus={focus} onSelect={setFocus} />
  );

  // On wide screens the headline steps aside while an item is being explored
  const copyHidden = Boolean(focus) && !compact;
  const copy = (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 12 }}
      animate={copyHidden ? { opacity: 0, y: -10 } : { opacity: 1, y: 0 }}
      transition={
        copyHidden
          ? { duration: 0.2, ease: "easeIn" }
          : { duration: 0.5, ease: EASE_OUT, delay: focus === null && !reduced ? 0.1 : 0 }
      }
      inert={copyHidden}
      className={`${copyHidden ? "pointer-events-none" : "pointer-events-auto"} max-w-[34rem]`}
    >
      <h1 className="text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.035em] text-gray-900 sm:text-6xl lg:text-[4.25rem]">
        Pass it on.
        <br />
        <span className="text-emerald-700">Get it back.</span>
      </h1>
      <p className="mt-5 max-w-[30rem] text-lg leading-relaxed text-gray-600">
        CampusReuse is where {college} students buy, sell and swap what they no longer need, and return
        what someone else has lost.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Link
          to="/signup"
          className="inline-flex items-center gap-2 rounded-lg border border-emerald-800 bg-emerald-700 px-[18px] py-2.5 text-[15px] font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-emerald-800 active:scale-[0.98]"
        >
          <Mail className="h-4 w-4 text-emerald-100" strokeWidth={2} />
          Join with your college email
        </Link>
        <Link
          to="/login"
          className="rounded-lg border border-gray-300 bg-white px-[18px] py-2.5 text-[15px] font-semibold text-gray-800 transition-[border-color,transform] duration-150 hover:border-gray-500 active:scale-[0.98]"
        >
          Log in
        </Link>
      </div>
      <p className="mt-4 text-sm text-gray-500">For verified @{COLLEGE_DOMAIN} accounts only.</p>
    </motion.div>
  );

  const hint = webgl && !focus && (
    <div className="mb-3 hidden justify-center md:flex">
      <p className="flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-sm text-gray-600">
        <MousePointerClick className="h-4 w-4" strokeWidth={1.75} />
        Click anything floating to see where it lives on CampusReuse
      </p>
    </div>
  );

  if (compact) {
    return (
      <section className="relative pt-20" style={{ background: theme.bg }}>
        <div className="mx-auto max-w-3xl px-5 pt-6 md:px-8">{copy}</div>
        <div ref={sceneRef} className="cr-scene relative mt-6 h-[64svh] min-h-[420px] overflow-hidden md:h-[58svh]">
          <div className="cr-scene-fade absolute inset-0" role="img" aria-label="A 3D campus with floating books, headphones, an ID card, keys, a water bottle, a backpack, a T-shirt and a watch">
            {scene}
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto max-w-3xl px-4 pb-4 md:px-8">
            <div className="mb-3 md:max-w-[400px]">
              <AnimatePresence mode="wait">
                {spot && <SpotCard key={spot.id} spot={spot} onClose={() => setFocus(null)} />}
              </AnimatePresence>
            </div>
            <ChipRow focus={focus} setFocus={setFocus} hovered={hovered} setHovered={setHovered} scroll />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section ref={sceneRef} className="cr-scene relative h-[100svh] min-h-[680px] overflow-hidden" style={{ background: theme.bg }}>
      <div className="absolute inset-0" role="img" aria-label="A 3D campus with floating books, headphones, an ID card, keys, a water bottle, a backpack, a T-shirt and a watch">
        {scene}
      </div>
      {/* keeps the headline readable over the city; fades away while exploring */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-[62%] transition-opacity duration-500"
        style={{
          opacity: focus ? 0 : 1,
          background: `linear-gradient(90deg, ${theme.bg} 0%, ${theme.bg}f2 38%, ${theme.bg}00 100%)`,
        }}
      />

      <div className="pointer-events-none absolute inset-0 mx-auto flex max-w-7xl flex-col px-8 lg:px-12">
        <div className="pt-[clamp(7rem,17vh,11rem)]">{copy}</div>

        <div className="mt-auto pb-7">
          <div className="pointer-events-none mb-4 flex justify-end">
            <div className="w-[380px]">
              <AnimatePresence mode="wait">
                {spot && <SpotCard key={spot.id} spot={spot} onClose={() => setFocus(null)} />}
              </AnimatePresence>
            </div>
          </div>
          {hint}
          <ChipRow focus={focus} setFocus={setFocus} hovered={hovered} setHovered={setHovered} />
        </div>
      </div>
    </section>
  );
}
