import { MotionConfig } from "motion/react";
import "../styles/landing.css";
import LandingNav from "../components/landing/LandingNav";
import LandingHeroIsland from "../components/landing/LandingHeroIsland";
import LandingSections from "../components/landing/LandingSections";

// Public landing page, shown at "/" to logged-out visitors (see components/HomeRoute.jsx).
export default function LandingPage() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="cr-landing min-h-screen text-gray-900" style={{ background: "var(--landing-bg)" }}>
        <LandingNav />
        <main>
          <LandingHeroIsland />
          <LandingSections />
        </main>
      </div>
    </MotionConfig>
  );
}
