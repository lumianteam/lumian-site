"use client";

import { applyRemoteProjects, type ApiProject } from "@/data/remote";

/* Hands the panel's projects (fetched on the server) to the client-side
   project list. It runs while rendering, before the sections after it, so
   server and browser render the same list. Renders nothing. */
export default function RemoteProjects({ projects }: { projects: ApiProject[] | null }) {
  applyRemoteProjects(projects);
  return null;
}
