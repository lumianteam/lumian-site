"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import ProjectForm from "@/components/admin/ProjectForm";
import {
  api,
  toInput,
  type AdminProject,
  type ProjectInput,
} from "@/components/admin/api";

export default function EditProjectPage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<ProjectInput | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<AdminProject>(`/api/admin/projects/${id}`)
      .then((p) => setData(toInput(p)))
      .catch((e) => setError((e as Error).message));
  }, [id]);

  if (error) return <p className="adm-error adm-page">{error}</p>;
  if (!data) return <p className="adm-empty adm-page">در حال بارگذاری…</p>;
  return <ProjectForm key={id} initial={data} id={Number(id)} />;
}
