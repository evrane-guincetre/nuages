import FondBrume from "@/components/ui/FondBrume";
import Onglets from "./Onglets";

// Mise en page commune des rubriques (Catégories, Notes, Progrès, Réglages…)
export default function PageCadre({
  titre,
  sousTitre,
  children,
  large = false,
  onglets,
}: {
  titre: string;
  sousTitre?: React.ReactNode;
  children: React.ReactNode;
  large?: boolean;
  onglets?: "categories" | "progres";
}) {
  return (
    <>
      <FondBrume />
      <main
        className={`mx-auto px-4 pt-[max(1.4rem,env(safe-area-inset-top))] sm:px-6 md:pt-28 ${large ? "max-w-6xl" : "max-w-3xl"}`}
        style={{ paddingBottom: "calc(var(--barre-bas) + 3rem)" }}
      >
        <header className="mb-5 pr-14 md:pr-0">
          <h1 className="font-serif text-[2.6rem] leading-none font-semibold italic sm:text-5xl" style={{ color: "var(--titre-section)" }}>
            {titre}
          </h1>
          {sousTitre && <p className="mt-2 text-[14.5px] font-light text-[var(--encre-douce)]">{sousTitre}</p>}
        </header>
        {onglets && <Onglets groupe={onglets} />}
        {children}
      </main>
    </>
  );
}
