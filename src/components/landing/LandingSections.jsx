import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Camera,
  Flag,
  Handshake,
  MessageCircle,
  Recycle,
  ScanSearch,
  Search,
  ShieldCheck,
} from "lucide-react";
import { COLLEGE_DOMAIN } from "../../config/college";
import { SCENE_THEME } from "./sceneTheme";

const EASE_OUT = [0.23, 1, 0.32, 1];

const FLOWS = [
  {
    title: "Pass it on",
    where: "Marketplace",
    steps: [
      { icon: Camera, title: "List it in a minute", body: "Add a photo, pick a category and choose to sell it, swap it or give it away free." },
      { icon: MessageCircle, title: "Students message you", body: "Anyone interested chats with you inside CampusReuse. No phone numbers needed." },
      { icon: Handshake, title: "Meet on campus", body: "Hand it over between classes, then mark the listing as sold." },
    ],
  },
  {
    title: "Get it back",
    where: "Lost & Found",
    steps: [
      { icon: Search, title: "Report what you lost or found", body: "Say what it is, where and when. Keep one detail back so the real owner can prove it's theirs." },
      { icon: ScanSearch, title: "See possible matches", body: "Each report is tagged automatically, and CampusReuse suggests matching reports from the other side." },
      { icon: Handshake, title: "Hand it back", body: "Message the owner or finder, return the item and mark the report as returned." },
    ],
  },
];

function Flow({ flow, reduced }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4 border-b border-gray-900 pb-3">
        <h3 className="text-2xl font-semibold tracking-[-0.02em] text-gray-900">{flow.title}</h3>
        <span className="text-sm font-medium text-emerald-700">{flow.where}</span>
      </div>
      <ol>
        {flow.steps.map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.li
              key={s.title}
              // starts visible: only a short lift, so nothing stays hidden if the reveal never fires
              initial={reduced ? false : { opacity: 0.6, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.5, ease: EASE_OUT, delay: i * 0.07 }}
              className="grid grid-cols-[2.25rem_1fr] gap-x-4 border-b border-emerald-100 py-5"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-emerald-700">
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
              </span>
              <div>
                <p className="font-semibold text-gray-900">
                  <span className="mr-2 tabular-nums text-gray-500">{i + 1}</span>
                  {s.title}
                </p>
                <p className="mt-1 max-w-[40ch] leading-relaxed text-gray-600">{s.body}</p>
              </div>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}

export default function LandingSections() {
  const reduced = Boolean(useReducedMotion());
  const college = COLLEGE_DOMAIN.split(".")[0].toUpperCase();

  return (
    <>
      <section id="how-it-works" className="scroll-mt-8 border-t border-emerald-100" style={{ background: SCENE_THEME.bgSoft }}>
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 md:px-8 md:py-28 lg:grid-cols-[minmax(0,2fr)_minmax(0,0.8fr)] lg:gap-16 lg:px-12">
          <div className="lg:order-2">
            <h2 className="text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-gray-900 md:text-5xl">
              Two ways things change hands.
            </h2>
            <p className="mt-5 max-w-[34ch] text-lg leading-relaxed text-gray-600">
              Sell what you are done with, or reunite something lost with its owner. Both happen between
              students on the same campus.
            </p>
          </div>
          <div className="grid gap-12 md:grid-cols-2 md:gap-10 lg:order-1">
            {FLOWS.map((f) => (
              <Flow key={f.title} flow={f} reduced={reduced} />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-emerald-900 text-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 md:px-8 md:py-24 lg:grid-cols-2 lg:px-12">
          <div>
            <h2 className="max-w-[16ch] text-4xl font-semibold leading-[1.05] tracking-[-0.03em] md:text-5xl">
              Only for {college} students.
            </h2>
            <p className="mt-5 max-w-[42ch] text-lg leading-relaxed text-emerald-100">
              Everyone you meet here signed up with a verified @{COLLEGE_DOMAIN} email, so the person
              selling your next textbook sits a few classrooms away.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/signup"
                className="group inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-[15px] font-semibold text-emerald-900 transition-[background-color,transform] duration-150 hover:bg-emerald-50 active:scale-[0.97]"
              >
                Create your account
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/login"
                className="rounded-xl px-4 py-3 text-[15px] font-semibold text-emerald-50 transition-colors hover:text-white"
              >
                I already have one
              </Link>
            </div>
          </div>
          <ul className="divide-y divide-emerald-800 self-end border-y border-emerald-800">
            {[
              { icon: ShieldCheck, title: "Verified college email", body: `Accounts unlock only after confirming an @${COLLEGE_DOMAIN} address.` },
              { icon: Flag, title: "Flag anything that looks off", body: "Listings and reports can be flagged, and admins review every flag." },
              { icon: MessageCircle, title: "Talk inside the app", body: "Arrange hand-overs in CampusReuse chat before you meet." },
            ].map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex gap-4 py-5">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" strokeWidth={1.75} />
                <div>
                  <p className="font-semibold">{title}</p>
                  <p className="mt-1 text-emerald-100">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <footer className="bg-emerald-950 text-emerald-100">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm md:px-8 lg:px-12">
          <span className="flex items-center gap-2 font-semibold text-white">
            <Recycle className="h-5 w-5 text-emerald-400" />
            CampusReuse
          </span>
          <span>Made for students of {college}.</span>
          <div className="flex gap-5">
            <Link to="/login" className="hover:text-white">
              Log in
            </Link>
            <Link to="/signup" className="hover:text-white">
              Sign up
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}
