import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useIsAdmin } from "../hooks/useIsAdmin";
import { isCollegeEmail } from "../config/college";
import VerifyEmailNotice from "./VerifyEmailNotice";

export default function ProtectedRoute({ children }) {
  const { currentUser, loading } = useAuth();
  const location = useLocation();

  // Full access needs a verified college address. Admins are the exception.
  const collegeEmail = Boolean(currentUser) && isCollegeEmail(currentUser.email);
  const hasAccess = collegeEmail && currentUser.emailVerified;
  const { isAdmin, loading: adminLoading } = useIsAdmin(
    currentUser && !hasAccess ? currentUser.uid : null
  );

  if (loading || adminLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Loading...
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (hasAccess || isAdmin) return children;

  return <VerifyEmailNotice user={currentUser} collegeEmail={collegeEmail} />;
}
