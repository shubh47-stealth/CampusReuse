// Landing hero, island layout: headline on plain cream at the left, a compact
// isometric campus with floating items at the right, category chips along the bottom.
// Same behaviour as LandingHero: chips or items open a card about that part of CampusReuse.
import { Suspense, lazy, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Mail, X } from "lucide-react";
import { SPOTS } from "./spots";
import { COLLEGE_DOMAIN } from "../../config/college";
import SceneFallback from "./SceneFallback";
import { SCENE_THEME as theme } from "./sceneTheme";

const IslandScene = lazy(() => import("./IslandScene"));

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
      initial={{ opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 6, scale: 0.98, transition: { duration: 0.14, ease: "easeIn" } }}
      transition={{ duration: 0.28, ease: EASE_OUT }}
      className="pointer-events-auto w-full rounded-2xl border border-gray-200 bg-white p-6 shadow-[0_12px_32px_-16px_rgba(42,38,33,0.3)]"
      role="region"
      aria-live="polite"
      aria-label={spot.label}
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
          <Icon className="h-5 w-5" strokeWidth={1.75} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-semibold leading-snug text-gray-900">{spot.label}</h2>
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
      <p className="mt-4 text-base leading-relaxed text-gray-700">{spot.body}</p>
      <div className="mt-5 flex flex-wrap items-center gap-1.5">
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
      className={`cr-chip-row pointer-events-auto flex gap-2 ${scroll ? "-mx-5 overflow-x-auto px-5 pb-1" : "flex-wrap"}`}
      role="group"
      aria-label="Explore what's on CampusReuse"
    >
      {SPOTS.map((s) => {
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
            className={`relative shrink-0 rounded-full border px-4 py-2 text-[15px] transition-[color,border-color,background-color] duration-150 active:scale-[0.97] ${
              active
                ? "border-emerald-700 text-white"
                : lit
                  ? "border-emerald-700 bg-white text-gray-900"
                  : "border-gray-300 bg-gray-50 text-gray-800 hover:border-gray-400 hover:bg-white"
            }`}
          >
            {active && (
              <motion.span
                layoutId="cr-island-chip"
                className="absolute inset-0 rounded-full bg-emerald-700"
                transition={{ type: "spring", bounce: 0.18, duration: 0.45 }}
              />
            )}
            <span className="relative whitespace-nowrap">{s.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default function LandingHeroIsland() {
  const [focus, setFocus] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [inView, setInView] = useState(true);
  const [webgl] = useState(hasWebGL);
  const compact = useMediaQuery("(max-width: 1023px)");
  const reduced = Boolean(useReducedMotion());
  const sectionRef = useRef(null);

  const spot = SPOTS.find((s) => s.id === focus);
  const college = COLLEGE_DOMAIN.split(".")[0].toUpperCase();

  // pause rendering once the hero scrolls out of view
  useEffect(() => {
    const el = sectionRef.current;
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
    <Suspense fallback={null}>
      <IslandScene
        focus={focus}
        onSelect={setFocus}
        onClear={() => setFocus(null)}
        compact={compact}
        reduced={reduced}
        active={inView}
        hovered={hovered}
        setHovered={setHovered}
      />
    </Suspense>
  ) : (
    <SceneFallback focus={focus} onSelect={setFocus} />
  );
  const sceneLabel =
    "A small isometric campus with notes, a T-shirt, headphones, a water bottle, an ID card, keys and books floating around it";

  // On wide screens the card takes the headline's place while an item is open
  const copyHidden = Boolean(focus) && !compact;
  const copy = (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 12 }}
      animate={copyHidden ? { opacity: 0, y: -10 } : { opacity: 1, y: 0 }}
      transition={copyHidden ? { duration: 0.2, ease: "easeIn" } : { duration: 0.5, ease: EASE_OUT }}
      inert={copyHidden}
      className={copyHidden ? "pointer-events-none" : ""}
    >
      <h1 className="text-[3.25rem] font-semibold leading-[0.95] tracking-[-0.045em] text-gray-900 sm:text-7xl lg:text-[clamp(5rem,7.2vw,7.25rem)]">
        Pass it on.
        <br />
        <span className="text-emerald-700">Get it back.</span>
      </h1>
      <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-gray-600 lg:mt-8 lg:text-[1.375rem] lg:leading-[1.55]">
        CampusReuse is where {college} students buy, sell and swap what they no longer need, and return what
        someone else has lost.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-3 lg:mt-10">
        <Link
          to="/signup"
          className="inline-flex h-12 items-center gap-2.5 rounded-lg bg-emerald-700 px-6 text-base font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-emerald-800 active:scale-[0.97] lg:h-14 lg:px-7 lg:text-lg"
        >
          <Mail className="h-[18px] w-[18px]" strokeWidth={2} />
          Join with your college email
        </Link>
        <Link
          to="/login"
          className="inline-flex h-12 items-center rounded-lg border border-gray-300 px-6 text-base font-semibold text-gray-900 transition-[background-color,border-color,transform] duration-150 hover:border-gray-400 hover:bg-white active:scale-[0.97] lg:h-14 lg:text-lg"
        >
          Log in
        </Link>
      </div>
      <p className="mt-4 text-sm text-gray-500 lg:text-[15px]">For verified @{COLLEGE_DOMAIN} accounts only</p>
    </motion.div>
  );

  if (compact) {
    return (
      <section ref={sectionRef} className="relative pt-20" style={{ background: theme.bg }}>
        <div className="mx-auto max-w-3xl px-5 pt-6 md:px-8">{copy}</div>
        <div className="relative mt-4 h-[56svh] min-h-[380px] max-h-[560px]">
          <div className="absolute inset-0" role="img" aria-label={sceneLabel}>
            {scene}
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto max-w-3xl px-5 md:px-8">
            <AnimatePresence mode="wait">
              {spot && (
                <div key={spot.id} className="mb-3 md:max-w-[420px]">
                  <SpotCard spot={spot} onClose={() => setFocus(null)} />
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
        <div className="mx-auto max-w-3xl px-5 pb-8 pt-2 md:px-8">
          <ChipRow focus={focus} setFocus={setFocus} hovered={hovered} setHovered={setHovered} scroll />
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      className="relative h-[100svh] min-h-[720px] max-h-[1100px] overflow-hidden"
      style={{ background: theme.bg }}
    >
      <div className="absolute bottom-20 right-0 top-20 w-[50%] xl:w-[52%]" role="img" aria-label={sceneLabel}>
        {scene}
      </div>

      <div className="pointer-events-none relative mx-auto flex h-full max-w-[1440px] flex-col px-12 xl:px-20">
        <div className="relative flex flex-1 items-center pt-20">
          <div className="pointer-events-auto w-[48%] max-w-[44rem]">{copy}</div>
          <div className="absolute left-0 top-1/2 w-[min(440px,40%)] -translate-y-1/2 pt-20">
            <AnimatePresence mode="wait">
              {spot && <SpotCard key={spot.id} spot={spot} onClose={() => setFocus(null)} />}
            </AnimatePresence>
          </div>
        </div>

        <div className="flex items-end justify-between gap-8 pb-10">
          <ChipRow focus={focus} setFocus={setFocus} hovered={hovered} setHovered={setHovered} />
          {webgl && (
            <p className="hidden shrink-0 pb-2.5 text-[15px] text-gray-500 min-[1400px]:block">
              Click anything floating to see where it lives on CampusReuse
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
