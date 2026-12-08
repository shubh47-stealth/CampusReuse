// Context for in-app match alerts (see MatchAlertsProvider.jsx).
import { createContext, useContext } from "react";

const EMPTY = {
  ready: false,
  myReports: [],
  matchesByReport: {},
  newByReport: {},
  totalNew: 0,
  markSeen: () => {},
};

export const MatchAlertsContext = createContext(EMPTY);

export function useMatchAlerts() {
  return useContext(MatchAlertsContext);
}
