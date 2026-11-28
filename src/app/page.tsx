import LandingPage from "@/components/landing/LandingPage";
import { fetchProjects } from "@/lib/api";

export default async function Page() {
  const projects = await fetchProjects();
  return <LandingPage projects={projects} />;
}
