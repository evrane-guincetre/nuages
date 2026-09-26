import type { NuageImage } from "@/content/schema";

const TAILLES = [480, 960, 1600];

// Image WebP en trois tailles : le navigateur choisit la plus adaptée à l'écran
export default function ImageNuage({
  image,
  sizes = "(min-width: 768px) 720px, 100vw",
  prioritaire = false,
  className = "",
}: {
  image: NuageImage;
  sizes?: string;
  prioritaire?: boolean;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`${image.src}-960.webp`}
      srcSet={TAILLES.map((t) => `${image.src}-${t}.webp ${t}w`).join(", ")}
      sizes={sizes}
      width={image.largeur}
      height={image.hauteur}
      alt={image.alt}
      loading={prioritaire ? "eager" : "lazy"}
      fetchPriority={prioritaire ? "high" : "auto"}
      decoding="async"
      className={className}
    />
  );
}
