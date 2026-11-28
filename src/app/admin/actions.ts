"use server";

import { updateTag } from "next/cache";
import { BACKEND_URL } from "@/lib/api";

/**
 * Drop the cached project list so the public site shows admin edits on the
 * next request instead of after the 30s revalidate window. Only a valid admin
 * token may trigger it (checked against the backend).
 */
export async function refreshProjects(token: string): Promise<boolean> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) return false;
  } catch {
    return false;
  }
  updateTag("projects");
  return true;
}
