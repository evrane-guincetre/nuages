import type { NuageType } from "@/content/schema";
import { TYPE_INFO } from "@/lib/types";

// « ● PHILOSOPHE » : pastille de la couleur du type + nom en petites capitales
export default function TypeNuage({
  type,
  suffixe,
  court = false,
  className = "",
}: {
  type: NuageType;
  suffixe?: string;
  court?: boolean; // libellé court (dans les petits nuages)
  className?: string;
}) {
  return (
    <span className={`surtitre inline-flex items-center gap-1.5 !text-[10px] ${className}`}>
      <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: TYPE_INFO[type].teinte }} aria-hidden />
      {court ? TYPE_INFO[type].court : TYPE_INFO[type].label}
      {suffixe && <span> · {suffixe}</span>}
    </span>
  );
}
