import { Link } from "react-router-dom";
import { Recycle } from "lucide-react";

export default function LandingNav() {
  return (
    <header className="absolute inset-x-0 top-0 z-20">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:h-20 md:px-8 lg:px-12" aria-label="Main">
        <Link to="/" className="flex items-center gap-2 text-[17px] font-semibold tracking-[-0.01em] text-gray-900">
          <Recycle className="h-6 w-6 text-emerald-600" strokeWidth={2} />
          CampusReuse
        </Link>
        <div className="flex items-center gap-1 text-[15px] md:gap-2">
          <a href="#how-it-works" className="hidden rounded-lg px-3 py-2 font-medium text-gray-600 transition-colors hover:text-gray-900 md:block">
            How it works
          </a>
          <Link to="/login" className="rounded-lg px-3 py-2 font-medium text-gray-700 transition-colors hover:text-gray-900">
            Log in
          </Link>
          <Link
            to="/signup"
            className="rounded-lg bg-emerald-700 px-3.5 py-2 font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-emerald-800 active:scale-[0.97]"
          >
            Sign up
          </Link>
        </div>
      </nav>
    </header>
  );
}
