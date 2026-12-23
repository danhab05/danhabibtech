import type { Page } from "@playwright/test";

/** Les 12 projets et l'adresse de leur page : c'est le contrat des routes `/projets/[slug]`. */
export const PROJECT_PAGES: Record<string, string> = {
  onzman: "OnZman",
  "notre-retraite": "Notre Retraite",
  "blg-immobilier": "BLG Immobilier",
  "crm-immobilier": "CRM immobilier",
  facilitimo: "Facilitimo",
  assia: "Assia",
  "tests-antigeniques": "Tests antigéniques",
  "factures-vers-excel": "Factures vers Excel",
  "ordonnance-pharmacie": "Ordonnance à la pharmacie",
  extractgrid: "ExtractGrid",
  ecoledirect: "EcoleDirect",
  "automatisation-scraping": "Automatisation & scraping",
};

/** Le moteur d'animation a démarré (drapeau posé par l'application une fois prête). */
export const motionReady = async (page: Page) => {
  await page.waitForFunction(
    () => document.documentElement.dataset.motion === "ready",
    undefined,
    { timeout: 10_000 },
  );
  await page.evaluate(() => document.fonts.ready);
};

/**
 * Liste les éléments qui ne sont PAS « vraiment visibles » (texte opaque, affiché, non rogné par un masque).
 * `toBeVisible` ne suffit pas : un titre à opacity 0 ou glissé hors de son masque reste « visible » pour Playwright.
 * Les variantes masquées exprès (display: none, ex. la marque de l'autre domaine) sont ignorées.
 */
export const hiddenTexts = (page: Page, selector: string) =>
  page.evaluate((sel) => {
    type Box = { l: number; t: number; r: number; b: number };
    const cut = (a: Box, b: Box): Box => ({
      l: Math.max(a.l, b.l),
      t: Math.max(a.t, b.t),
      r: Math.min(a.r, b.r),
      b: Math.min(a.b, b.b),
    });
    const px = (v: string, size: number) =>
      v.endsWith("%") ? (parseFloat(v) / 100) * size : parseFloat(v) || 0;

    const reason = (el: Element): string | null => {
      const leaves = [el, ...el.querySelectorAll("*")].filter((n) =>
        [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent?.trim()),
      );
      let shown = 0;
      for (const leaf of leaves) {
        const style = getComputedStyle(leaf);
        const r = leaf.getBoundingClientRect();
        if (style.display === "none" || (r.width === 0 && r.height === 0)) continue;
        if (style.visibility !== "visible") return "visibility";
        let box: Box = { l: r.left, t: r.top, r: r.right, b: r.bottom };
        let opacity = 1;
        for (
          let n: Element | null = leaf;
          n && n !== document.documentElement;
          n = n.parentElement
        ) {
          const s = getComputedStyle(n);
          const a = n.getBoundingClientRect();
          opacity *= parseFloat(s.opacity);
          if (n !== leaf && /hidden|clip/.test(`${s.overflowX} ${s.overflowY}`)) {
            box = cut(box, { l: a.left, t: a.top, r: a.right, b: a.bottom });
          }
          const inset = /^inset\(([^)]+)\)/.exec(s.clipPath);
          if (inset) {
            const p = inset[1].split(" round ")[0].trim().split(/\s+/);
            const top = px(p[0], a.height);
            const right = px(p[1] ?? p[0], a.width);
            const bottom = px(p[2] ?? p[0], a.height);
            const left = px(p[3] ?? p[1] ?? p[0], a.width);
            box = cut(box, {
              l: a.left + left,
              t: a.top + top,
              r: a.right - right,
              b: a.bottom - bottom,
            });
          } else if (/^circle\(0(px|%)?[ )]/.test(s.clipPath)) {
            return "clip-path";
          }
        }
        if (opacity < 0.95) return "opacity";
        const full = r.width * r.height;
        const area = Math.max(0, box.r - box.l) * Math.max(0, box.b - box.t);
        if (full < 1 || area / full < 0.9) return "mask";
        shown++;
      }
      return shown ? null : "empty";
    };

    return [...document.querySelectorAll(sel)]
      .map((el) => ({
        text: (el.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 48),
        why: reason(el),
      }))
      .filter((x) => x.why);
  }, selector);

/** Fait défiler jusqu'à `y` en passant par les positions intermédiaires (pour déclencher ce qui s'y trouve). */
export const scrollToY = async (page: Page, y: number) => {
  const from = await page.evaluate(() => window.scrollY);
  const steps = Math.max(1, Math.ceil(Math.abs(y - from) / 240));
  for (let i = 1; i <= steps; i++) {
    const at = Math.round(from + ((y - from) * i) / steps);
    await page.evaluate((v) => window.scrollTo(0, v), at);
    await page.waitForTimeout(40);
  }
};

/** Hauteur maximale de défilement de la page. */
export const maxScroll = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);

/** État visuel (arrondi) des éléments ciblés : sert à vérifier qu'une animation suit le défilement. */
export const visualState = (page: Page, selector: string) =>
  page.evaluate(
    (sel) =>
      [...document.querySelectorAll(sel)].map((el) => {
        const s = getComputedStyle(el);
        return [s.transform, s.opacity, s.clipPath, s.strokeDashoffset]
          .join("|")
          .replace(/-?\d+\.\d+/g, (n) => String(Math.round(parseFloat(n) * 50) / 50));
      }),
    selector,
  );

/** Attend que l'état visuel ne bouge plus (les animations synchronisées au défilement ont rattrapé la position). */
export const settled = async (page: Page, selector: string) => {
  let previous = "";
  for (let i = 0; i < 50; i++) {
    const current = JSON.stringify(await visualState(page, selector));
    // Une animation encore dans son délai de départ a l'air immobile : on attend aussi la fin de toutes celles en cours.
    const busy = await page.evaluate(() =>
      document.getAnimations().some((a) => a.playState === "running"),
    );
    if (!busy && current === previous) return JSON.parse(current) as string[];
    previous = current;
    await page.waitForTimeout(160);
  }
  throw new Error(`"${selector}" never settles: something keeps animating`);
};

/** Compte les appels à requestAnimationFrame (à poser avant le chargement de la page). */
export const countAnimationFrames = (page: Page) =>
  page.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window);
    const w = window as unknown as { __frames: number };
    w.__frames = 0;
    window.requestAnimationFrame = (cb) =>
      raf((t) => {
        w.__frames++;
        cb(t);
      });
  });

export const framesDuring = async (page: Page, ms: number) => {
  await page.evaluate(() => {
    (window as unknown as { __frames: number }).__frames = 0;
  });
  await page.waitForTimeout(ms);
  return page.evaluate(() => (window as unknown as { __frames: number }).__frames);
};

export const noHorizontalOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
