import { BrowserRouter, Routes, Route } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import SignupPage from "./pages/SignupPage";
import ChatPage from "./pages/ChatPage";
import InboxPage from "./pages/InboxPage";
import MyListingsPage from "./pages/MyListingsPage";
import LostFoundPage from "./pages/LostFoundPage";
import ReportItemPage from "./pages/ReportItemPage";
import MatchesPage from "./pages/MatchesPage";
import AdminPage from "./pages/AdminPage";
import ImpactPage from "./pages/ImpactPage";
import CreateItemPage from "./pages/CreateItemPage";
import AppNav from "./components/AppNav";
import PageTransition from "./components/PageTransition";
import ProtectedRoute from "./components/ProtectedRoute";
import HomeRoute from "./components/HomeRoute";
import ToastProvider from "./components/toast/ToastProvider";
import MatchAlertsProvider from "./components/matches/MatchAlertsProvider";
import MyReportsPage from "./pages/MyReportsPage";

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
      <MatchAlertsProvider>
      <AppNav />
      <PageTransition>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        {/* Logged out: landing page. Otherwise unchanged: ProtectedRoute + MarketplacePage */}
        <Route path="/" element={<HomeRoute />} />
        <Route
          path="/sell"
          element={
            <ProtectedRoute>
              <CreateItemPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/lost-found"
          element={
            <ProtectedRoute>
              <LostFoundPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/lost-found/new"
          element={
            <ProtectedRoute>
              <ReportItemPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/lost-found/matches/:reportId"
          element={
            <ProtectedRoute>
              <MatchesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/impact"
          element={
            <ProtectedRoute>
              <ImpactPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-listings"
          element={
            <ProtectedRoute>
              <MyListingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-reports"
          element={
            <ProtectedRoute>
              <MyReportsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/messages"
          element={
            <ProtectedRoute>
              <InboxPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/chat/:otherUid"
          element={
            <ProtectedRoute>
              <ChatPage />
            </ProtectedRoute>
          }
        />
      </Routes>
      </PageTransition>
      </MatchAlertsProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
