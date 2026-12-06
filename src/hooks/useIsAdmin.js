import { useEffect, useState } from "react";
import { checkIsAdmin } from "../services/flagService";

// Is this user listed in the admins collection? { isAdmin, loading }
// Pass null while there is nothing to check.
export function useIsAdmin(uid) {
  const [result, setResult] = useState({ uid: null, isAdmin: false });

  useEffect(() => {
    if (!uid) return;
    let cancelled = false;
    checkIsAdmin(uid).then((isAdmin) => {
      if (!cancelled) setResult({ uid, isAdmin });
    });
    return () => {
      cancelled = true;
    };
  }, [uid]);

  if (!uid) return { isAdmin: false, loading: false };
  return { isAdmin: result.uid === uid && result.isAdmin, loading: result.uid !== uid };
}
