/**
 * Flèches dessinées (les polices du site n'ont ni « → » ni « ↗ » : le navigateur irait les chercher
 * dans une police du système, parfois sous forme d'émoji). Taille et couleur du texte voisin.
 */
const PATHS = {
  right: "M3 12h17m-6.5-6.5L20 12l-6.5 6.5",
  down: "M12 3v17m6.5-6.5L12 20l-6.5-6.5",
  out: "M6.5 17.5 17.5 6.5M8 6.5h9.5V16",
  left: "M21 12H4m6.5-6.5L4 12l6.5 6.5",
} as const;

export default function Arrow({
  to = "right",
  className,
}: {
  to?: keyof typeof PATHS;
  className?: string;
}) {
  return (
    <svg
      className={className ? `arrow ${className}` : "arrow"}
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={PATHS[to]} />
    </svg>
  );
}
