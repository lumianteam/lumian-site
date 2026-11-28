"use client";

import { createContext, useContext } from "react";
import { portfolioProjects, type PortfolioProject } from "./portfolio";

/* ---------------------------------------------------------------------------
   The portfolio list, as fetched from the backend by the page (server side).
   Defaults to the bundled static list, so every component keeps working when
   the API is down or a page doesn't provide it.
--------------------------------------------------------------------------- */

const ProjectsContext = createContext<PortfolioProject[]>(portfolioProjects);

export function ProjectsProvider({
  projects,
  children,
}: {
  projects?: PortfolioProject[];
  children: React.ReactNode;
}) {
  return (
    <ProjectsContext.Provider
      value={projects && projects.length ? projects : portfolioProjects}
    >
      {children}
    </ProjectsContext.Provider>
  );
}

export function useProjects() {
  return useContext(ProjectsContext);
}
