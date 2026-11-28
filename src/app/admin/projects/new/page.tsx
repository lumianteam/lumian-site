"use client";

import ProjectForm, { blankProject } from "@/components/admin/ProjectForm";

export default function NewProjectPage() {
  return <ProjectForm initial={blankProject()} />;
}
