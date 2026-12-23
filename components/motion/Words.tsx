import { Fragment } from "react";
import type { CSSProperties } from "react";

/**
 * Mots d'un titre, chacun dans son masque. L'animation d'entrée est en CSS ([data-intro]) :
 * le titre du premier écran n'attend pas le JavaScript et reste le plus grand élément peint.
 * `em` : mots mis en avant (italique doré). `start` : rang du premier mot, pour enchaîner
 * la cascade d'une ligne à la suivante.
 */
export default function Words({
  text,
  em = [],
  start = 0,
}: {
  text: string;
  em?: string[];
  start?: number;
}) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, i) => (
        <Fragment key={i}>
          <span className="w">
            <span
              className={em.includes(word.replace(/[.,;:!?]+$/, "")) ? "w-in em" : "w-in"}
              style={{ "--i": start + i } as CSSProperties}
            >
              {word}
            </span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}
