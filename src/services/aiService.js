import { auth } from "../firebase/config";

/**
 * Ask the serverless function for AI tags describing a report.
 * Never throws: if the AI is unavailable the report is still created, just without tags.
 * report: { title, description, category, imageUrl? }
 */
export async function analyzeReport({ title, description, category, imageUrl }) {
  const user = auth.currentUser;
  if (!user) return [];

  try {
    const token = await user.getIdToken();
    const res = await fetch("/api/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ title, description, category, imageUrl: imageUrl || undefined }),
    });

    if (!res.ok) throw new Error(`analyze failed with status ${res.status}`);

    const data = await res.json();
    return Array.isArray(data.tags) ? data.tags : [];
  } catch (err) {
    console.warn("AI tagging skipped:", err);
    return [];
  }
}