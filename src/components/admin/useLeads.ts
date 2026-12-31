"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { errText } from "./fields";
import type { Lead } from "./types";

export type LeadPatch = Partial<Pick<Lead, "status" | "note">>;

/** Customer requests, loaded once and shared by the dashboard, the requests
    section and the badge in the menu. Refreshed when the tab is looked at
    again, so a panel left open all day doesn't go stale. */
export function useLeads(token: string, on: boolean) {
  const [list, setList] = useState<Lead[] | null>(null);
  const [at, setAt] = useState(0); // when the list was read; "2 hours ago" counts from here
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setBusy(true);
    try {
      const r = await api<Lead[]>("/api/leads", { token });
      setList(r);
      setAt(Date.now());
      setError("");
    } catch (e) {
      setError(errText(e));
    } finally {
      setBusy(false);
    }
  }, [token]);

  useEffect(() => {
    if (!on) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch on open
    load();
    const seen = () => document.visibilityState === "visible" && load();
    document.addEventListener("visibilitychange", seen);
    return () => document.removeEventListener("visibilitychange", seen);
  }, [on, load]);

  const patch = useCallback(
    async (id: number, body: LeadPatch) => {
      const next = await api<Lead>(`/api/leads/${id}`, { method: "PATCH", json: body, token });
      setList((ls) => ls?.map((l) => (l.id === id ? next : l)) ?? null);
    },
    [token],
  );

  const remove = useCallback(
    async (id: number) => {
      await api(`/api/leads/${id}`, { method: "DELETE", token });
      setList((ls) => ls?.filter((l) => l.id !== id) ?? null);
    },
    [token],
  );

  return { list, at, error, busy, load, patch, remove };
}

export type Leads = ReturnType<typeof useLeads>;
