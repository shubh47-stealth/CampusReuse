import { Link } from "react-router-dom";
import { Mail, Flag, MessageCircle, Recycle, ShieldCheck } from "lucide-react";
import { COLLEGE_DOMAIN } from "../../config/college";

export default function LandingSections() {
  const college = COLLEGE_DOMAIN.split(".")[0].toUpperCase();

  return (
    <>
      <section id="how-it-works" className="scroll-mt-4 bg-emerald-700 text-white">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-20 md:px-8 md:py-24 lg:grid-cols-2 lg:px-12 xl:px-20">
          <div>
            <h2 className="max-w-[16ch] text-4xl font-semibold leading-[1.05] tracking-[-0.03em] md:text-5xl">
              Only for {college} students
            </h2>
            <p className="mt-5 max-w-[42ch] text-lg leading-relaxed text-emerald-100">
              Everyone you meet here signed up with a verified @{COLLEGE_DOMAIN} email, so the person
              selling your next textbook sits a few classrooms away.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 rounded-lg bg-white px-[18px] py-2.5 text-[15px] font-semibold text-emerald-800 transition-[background-color,transform] duration-150 hover:bg-emerald-50 active:scale-[0.98]"
              >
                <Mail className="h-4 w-4 text-emerald-700" strokeWidth={2} aria-hidden="true" />
                Create your account
              </Link>
              <Link
                to="/login"
                className="rounded-lg px-4 py-2.5 text-[15px] font-semibold text-emerald-50 transition-colors hover:text-white"
              >
                I already have one
              </Link>
            </div>
          </div>
          <ul className="divide-y divide-emerald-600 self-end border-y border-emerald-600">
            {[
              { icon: ShieldCheck, title: "Verified college email", body: `Accounts unlock only after confirming an @${COLLEGE_DOMAIN} address.` },
              { icon: Flag, title: "Flag anything that looks off", body: "Listings and reports can be flagged, and admins review every flag." },
              { icon: MessageCircle, title: "Talk inside the app", body: "Arrange hand-overs in CampusReuse chat before you meet." },
            ].map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex gap-4 py-5">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-emerald-200" strokeWidth={1.75} />
                <div>
                  <p className="font-semibold">{title}</p>
                  <p className="mt-1 text-emerald-100">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>


      <footer className="bg-emerald-900 text-emerald-100">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm md:px-8 lg:px-12 xl:px-20">
          <span className="flex items-center gap-2 font-semibold text-white">
            <Recycle className="h-5 w-5 text-emerald-300" />
            CampusReuse
          </span>
          <span>Made for students of {college}</span>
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
