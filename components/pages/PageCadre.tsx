import FondBrume from "@/components/ui/FondBrume";

// Mise en page commune des rubriques (Ciel entier, Catégories, Réglages…)
export default function PageCadre({
  titre,
  sousTitre,
  children,
  large = false,
}: {
  titre: string;
  sousTitre?: React.ReactNode;
  children: React.ReactNode;
  large?: boolean;
}) {
  return (
    <>
      <FondBrume />
      <main
        className={`mx-auto px-4 pt-[max(1.5rem,env(safe-area-inset-top))] sm:px-6 md:pt-24 ${large ? "max-w-6xl" : "max-w-3xl"}`}
        style={{ paddingBottom: "calc(var(--barre-bas) + 3rem)" }}
      >
        <header className="mb-6">
          <h1 className="font-serif text-4xl tracking-tight sm:text-5xl">{titre}</h1>
          {sousTitre && <p className="mt-2 text-[15px] text-[var(--encre-douce)]">{sousTitre}</p>}
        </header>
        {children}
      </main>
    </>
  );
}
