import { Link } from "react-router-dom";
import { Recycle } from "lucide-react";
import ThemeToggle from "../ThemeToggle";

export default function LandingNav() {
  return (
    <header className="absolute inset-x-0 top-0 z-20">
      <nav className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-5 md:h-20 md:px-8 lg:px-12 xl:px-20" aria-label="Main">
        <Link to="/" className="flex items-center gap-2 text-[17px] font-semibold tracking-[-0.01em] text-gray-900 lg:text-xl">
          <Recycle className="h-6 w-6 text-emerald-700" strokeWidth={2} />
          CampusReuse
        </Link>
        <div className="flex items-center gap-1 text-[15px] sm:gap-2 md:gap-3 lg:text-base">
          <a
            href="#how-it-works"
            className="hidden px-3 py-2 font-medium text-gray-900 decoration-red-500 decoration-2 underline-offset-[10px] transition-colors hover:underline md:block"
          >
            How it works
          </a>
          <Link
            to="/impact"
            className="hidden px-3 py-2 font-medium text-gray-900 decoration-red-500 decoration-2 underline-offset-[10px] transition-colors hover:underline md:block"
          >
            Impact
          </Link>
          <ThemeToggle className="w-8 sm:w-9" />
          <Link
            to="/login"
            className="whitespace-nowrap rounded-lg border-[1.5px] border-emerald-700 px-2.5 py-2 font-semibold text-emerald-700 sm:px-3.5 transition-[background-color,transform] duration-150 hover:bg-emerald-50 active:scale-[0.97] md:ml-2 md:px-5"
          >
            Log in
          </Link>
          <Link
            to="/signup"
            className="whitespace-nowrap rounded-lg border-[1.5px] border-emerald-700 bg-emerald-700 px-2.5 py-2 sm:px-3.5 font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-emerald-800 active:scale-[0.97] md:px-5"
          >
            Sign up
          </Link>
        </div>
      </nav>
    </header>
  );
}
