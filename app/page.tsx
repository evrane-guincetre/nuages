import Accueil from "@/components/sky/Accueil";
import { getResumes } from "@/lib/content";

export default function Home() {
  return <Accueil nuages={getResumes()} />;
}
