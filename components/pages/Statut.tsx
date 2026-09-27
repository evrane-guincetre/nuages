// Petites étiquettes de statut (« ✓ Lu », « À revoir »), couleurs du thème
export function PastilleStatut({ revoir, lu }: { revoir: boolean; lu: boolean }) {
  if (!revoir && !lu) return null;
  return (
    <span
      className="rounded-full px-2 py-0.5 text-[10.5px] font-semibold whitespace-nowrap"
      style={
        revoir
          ? { color: "var(--revoir)", background: "var(--revoir-fond)", border: "1px solid var(--revoir)" }
          : { color: "var(--succes)", background: "var(--succes-fond)" }
      }
    >
      {revoir ? "À revoir" : "✓ Lu"}
    </span>
  );
}
