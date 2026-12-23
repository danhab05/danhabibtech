/**
 * L'étoile à quatre branches du logo. Avec les orbites (ellipses), c'est la seule famille de formes du site.
 * `STAR` : le tracé, centré sur (0, 0), rayon 1 — à placer dans un SVG avec `transform="translate(x y) scale(r)"`.
 */
export const STAR =
  "M0-1C.06-.34.34-.06 1 0 .34.06.06.34 0 1-.06.34-.34.06-1 0-.34-.06-.06-.34 0-1Z";

/** Étoile décorative, à la taille du texte par défaut (1em), couleur héritée. */
export default function Star({ className }: { className?: string }) {
  return (
    <svg
      className={className ? `star ${className}` : "star"}
      viewBox="-1 -1 2 2"
      width="1em"
      height="1em"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d={STAR} />
    </svg>
  );
}
