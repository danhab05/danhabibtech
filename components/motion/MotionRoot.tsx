"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import "lenis/dist/lenis.css";
import { createMotion, type Motion } from "./engine";

const REDUCED = "(prefers-reduced-motion: reduce)";
const FINE = "(hover: hover) and (pointer: fine)";

/**
 * Branche le moteur d'animation sur la page (voir engine.ts) et porte le rideau de
 * transition et le curseur. Monté une seule fois, dans app/layout.tsx.
 * En mouvement réduit, rien ne démarre : la page reste complète et immobile.
 */
export default function MotionRoot() {
  const pathname = usePathname();
  const router = useRouter();
  const routerRef = useRef(router);
  routerRef.current = router;
  const curtain = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const motion = useRef<Motion | null>(null);
  const [fine, setFine] = useState(false);
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const reducedQuery = window.matchMedia(REDUCED);
    const fineQuery = window.matchMedia(FINE);
    const sync = () => {
      setReduced(reducedQuery.matches);
      setFine(fineQuery.matches && !reducedQuery.matches);
    };
    sync();
    reducedQuery.addEventListener("change", sync);
    fineQuery.addEventListener("change", sync);
    return () => {
      reducedQuery.removeEventListener("change", sync);
      fineQuery.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (reduced !== false) return;
    const instance = createMotion({
      // Le moteur place lui-même la page (haut ou ancre), rideau fermé : Next n'y touche pas.
      push: (href) => routerRef.current.push(href, { scroll: false }),
      curtain: curtain.current,
      cursor: cursor.current,
      fine,
    });
    motion.current = instance;
    return () => {
      motion.current = null;
      instance.destroy();
    };
  }, [reduced, fine]);

  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    motion.current?.routeChanged();
  }, [pathname]);

  return (
    <>
      <div className="curtain" data-state="idle" ref={curtain} aria-hidden="true">
        <svg className="curtain-mark" viewBox="0 0 100 100" focusable="false">
          <path d="M50 4 C53 34 66 47 96 50 C66 53 53 66 50 96 C47 66 34 53 4 50 C34 47 47 34 50 4 Z" />
        </svg>
      </div>
      {fine && (
        <div className="cursor" ref={cursor} aria-hidden="true">
          <span className="cursor-label" />
        </div>
      )}
    </>
  );
}
