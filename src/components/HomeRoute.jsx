import { Suspense, lazy } from "react";
import { useAuth } from "../context/AuthContext";
import ProtectedRoute from "./ProtectedRoute";
import MarketplacePage from "../pages/MarketplacePage";

// Loaded only for logged-out visitors, so signed-in users never download the 3D scene
const LandingPage = lazy(() => import("../pages/LandingPage"));

// "/" shows the landing page to logged-out visitors. Everyone else gets exactly
// what "/" did before: ProtectedRoute (loading, verify-email, admin rules) + Marketplace.
export default function HomeRoute() {
  const { currentUser, loading } = useAuth();

  if (!loading && !currentUser) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-gray-50" />}>
        <LandingPage />
      </Suspense>
    );
  }

  return (
    <ProtectedRoute>
      <MarketplacePage />
    </ProtectedRoute>
  );
}
