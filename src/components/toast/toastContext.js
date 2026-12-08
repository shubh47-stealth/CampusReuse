// Context for the small notification toasts (see ToastProvider.jsx).
import { createContext, useContext } from "react";

export const ToastContext = createContext(null);

// toast({ message, tone?: "success" | "info" | "error", action?: { label, onClick }, duration? })
// Returns the toast id; pass it to dismiss(id) to close it early.
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}
