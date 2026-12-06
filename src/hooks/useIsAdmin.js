import { useEffect, useState } from "react";
import { checkIsAdmin } from "../services/flagService";

// Is this user listed in the admins collection? { isAdmin, loading }
export function useIsAdmin(uid) {
  const [state, setState] = useState({ isAdmin: false, loading: Boolean(uid) });

  useEffect(() => {
    if (!uid) {
      setState({ isAdmin: false, loading: false });
      return;
    }
    let cancelled = false;
    setState((s) => ({ ...s, loading: true }));
    checkIsAdmin(uid).then((isAdmin) => {
      if (!cancelled) setState({ isAdmin, loading: false });
    });
    return () => {
      cancelled = true;
    };
  }, [uid]);

  return state;
}