"use client";

/* ---------------------------------------------------------------------------
   Browser-side client for the admin API. Requests go to this origin's /api/*,
   which next.config.ts proxies to the FastAPI backend. The JWT lives in
   localStorage; a 401 clears it and sends the admin back to the login page.
--------------------------------------------------------------------------- */

import type { PortfolioProject } from "@/data/portfolio";
import { refreshProjects } from "@/app/admin/actions";

const TOKEN_KEY = "sudo-admin-token";
const USER_KEY = "sudo-admin-user";

export type LeadStatus = "new" | "to_call" | "contacted" | "won" | "lost";

export type Lead = {
  id: number;
  name: string;
  phone: string;
  message: string;
  status: LeadStatus;
  admin_note: string;
  lang: string;
  source: string;
  created_at: string;
  updated_at: string;
  contacted_at: string | null;
};

export type LeadStats = {
  total: number;
  today: number;
  by_status: Record<LeadStatus, number>;
};

export type AdminProject = PortfolioProject & {
  id: number;
  sort_order: number;
  published: boolean;
  group: "platforms" | "commerce" | "bots";
  tint: string;
  created_at: string;
  updated_at: string;
};

export type ProjectInput = Omit<
  AdminProject,
  "id" | "created_at" | "updated_at" | "sort_order"
> & { sort_order?: number };

/** An admin project minus the server-managed fields, ready to PUT back. */
export function toInput(p: AdminProject): ProjectInput {
  const rest: Partial<AdminProject> = { ...p };
  delete rest.id;
  delete rest.created_at;
  delete rest.updated_at;
  return rest as ProjectInput;
}

export const STATUS_LABEL: Record<LeadStatus, string> = {
  new: "جدید",
  to_call: "باید تماس بگیریم",
  contacted: "تماس گرفته شد",
  won: "قرارداد / موفق",
  lost: "منصرف شد",
};

export const GROUP_LABEL: Record<AdminProject["group"], string> = {
  platforms: "پلتفرم‌ها",
  commerce: "فروش و عملیات",
  bots: "ربات‌ها",
};

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export const auth = {
  token: () => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  user: () => {
    try {
      return localStorage.getItem(USER_KEY);
    } catch {
      return null;
    }
  },
  set(token: string, user: string) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, user);
  },
  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } catch {}
  },
};

function detailOf(body: unknown, fallback: string): string {
  if (body && typeof body === "object" && "detail" in body) {
    const d = (body as { detail: unknown }).detail;
    if (typeof d === "string") return d;
    if (Array.isArray(d) && d[0]?.msg) {
      const loc = Array.isArray(d[0].loc) ? d[0].loc.slice(1).join(".") : "";
      return loc ? `${loc}: ${d[0].msg}` : d[0].msg;
    }
  }
  return fallback;
}

export async function api<T>(
  path: string,
  init: RequestInit & { json?: unknown } = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  const token = auth.token();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  let body = init.body;
  if (init.json !== undefined) {
    headers.set("Content-Type", "application/json");
    body = JSON.stringify(init.json);
  }
  const res = await fetch(path, { ...init, headers, body });
  if (res.status === 401 && !path.endsWith("/login")) {
    auth.clear();
    if (!location.pathname.startsWith("/admin/login")) {
      location.href = "/admin/login";
    }
    throw new ApiError(401, "نشست شما منقضی شده است");
  }
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new ApiError(res.status, detailOf(data, `خطای سرور (${res.status})`));
  }
  const method = (init.method ?? "GET").toUpperCase();
  if (method !== "GET" && path.startsWith("/api/admin/projects")) {
    refreshSite();
  }
  if (res.status === 204) return undefined as T;
  const type = res.headers.get("content-type") ?? "";
  return (type.includes("json") ? res.json() : res.text()) as Promise<T>;
}

/** Tell the public site to drop its cached project list (fire and forget). */
export function refreshSite() {
  const token = auth.token();
  if (token) refreshProjects(token).catch(() => {});
}

export async function uploadImage(
  file: File,
): Promise<{ src: string; width: number; height: number }> {
  const fd = new FormData();
  fd.append("file", file);
  return api("/api/admin/uploads", { method: "POST", body: fd });
}

export async function downloadLeadsCsv(query: string) {
  const token = auth.token();
  const res = await fetch(`/api/admin/leads/export.csv${query}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) throw new ApiError(res.status, "دریافت فایل ناموفق بود");
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "leads.csv";
  a.click();
  URL.revokeObjectURL(url);
}

const dateFmt = new Intl.DateTimeFormat("fa-IR", {
  dateStyle: "medium",
  timeStyle: "short",
});
const rel = new Intl.RelativeTimeFormat("fa", { numeric: "auto" });

export function faDate(iso: string) {
  return dateFmt.format(new Date(iso));
}

export function faAgo(iso: string) {
  const sec = (new Date(iso).getTime() - Date.now()) / 1000;
  const abs = Math.abs(sec);
  if (abs < 60) return "همین الان";
  if (abs < 3600) return rel.format(Math.round(sec / 60), "minute");
  if (abs < 86400) return rel.format(Math.round(sec / 3600), "hour");
  if (abs < 86400 * 30) return rel.format(Math.round(sec / 86400), "day");
  return faDate(iso);
}

export const faNum = (n: number) => n.toLocaleString("fa-IR");
