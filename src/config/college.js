// CampusReuse is only for this college. Admins are the one exception (see firestore.rules).
export const COLLEGE_DOMAIN = "bmsce.ac.in";

export function isCollegeEmail(email) {
  return typeof email === "string" && email.trim().toLowerCase().endsWith(`@${COLLEGE_DOMAIN}`);
}
