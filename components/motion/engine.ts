/**
 * Moteur d'animation du site (sans React). Tout repose sur trois idées :
 *
 * 1. Le CSS décrit les animations, le JavaScript ne fournit que des valeurs.
 *    `[data-scrub]` reçoit `--p` (0 → 1) selon sa position à l'écran ; le CSS en déduit
 *    transform, opacity, clip-path, stroke-dashoffset. L'état est donc une fonction pure
 *    du défilement : on remonte, tout se rejoue à l'envers.
 * 2. Tout n'existe que sous `html[data-motion]`. Sans JavaScript, en mouvement réduit ou si
 *    l'application ne démarre pas, la page reste complète et immobile.
 * 3. Rien ne tourne au repos : pas de boucle requestAnimationFrame permanente. Les mises à
 *    jour partent des événements (défilement, pointeur, redimensionnement).
 */
// Les types de gsap/SplitText sont déclarés par le paquet gsap ; seul SplitText est embarqué (pas le cœur de GSAP).
import type {} from "gsap";
import { SplitText } from "gsap/SplitText";
import type Lenis from "lenis";

/* ------------------------------------------------------------------ */
/* Progression au défilement : [data-scrub] → --p                      */
/* ------------------------------------------------------------------ */

/** Un repère : fraction de la hauteur de l'élément, fraction de la hauteur de l'écran. */
type Mark = [element: number, viewport: number];
type Range =
  | { kind: "edges"; start: Mark; end: Mark; fromTop?: boolean }
  | { kind: "pin" }
  | { kind: "stack" }
  | { kind: "page" };

const PRESETS: Record<string, Range> = {
  // Traverse l'écran : du premier pixel visible en bas au dernier pixel visible en haut.
  view: { kind: "edges", start: [0, 1], end: [1, 0] },
  // Entre : du bas de l'écran jusqu'au tiers haut.
  enter: { kind: "edges", start: [0, 1], end: [0, 0.35] },
  // Entre en entier : du premier pixel visible à l'élément entièrement à l'écran.
  in: { kind: "edges", start: [0, 1], end: [1, 1] },
  // Sort par le haut : de sa position en haut d'écran jusqu'à disparition.
  exit: { kind: "edges", start: [0, 0], end: [1, 0] },
  // Passe par le centre de l'écran.
  center: { kind: "edges", start: [0, 0.85], end: [1, 0.15] },
  // Scène épinglée : pendant que l'enfant « sticky » reste à l'écran.
  pin: { kind: "pin" },
  // Carte d'une pile (position: sticky) : de l'instant où elle se colle jusqu'à ce que la suivante l'ait recouverte.
  stack: { kind: "stack" },
  // Premier écran : du haut de la page jusqu'à ce que l'élément soit sorti par le haut.
  hero: { kind: "edges", start: [0, 0], end: [1, 0], fromTop: true },
  // Toute la page.
  page: { kind: "page" },
};

const FRACTION: Record<string, number> = { top: 0, center: 0.5, bottom: 1 };
const fraction = (token: string) =>
  token in FRACTION ? FRACTION[token] : parseFloat(token) / 100;

/** `data-scrub="view"` ou `data-scrub="top 80%, bottom 20%"` (repère de l'élément, repère de l'écran). */
const parseRange = (value: string | undefined): Range => {
  const v = (value ?? "").trim();
  if (!v) return PRESETS.view;
  if (v in PRESETS) return PRESETS[v];
  const marks = v.split(",").map((part) => part.trim().split(/\s+/).map(fraction));
  if (marks.length === 2 && marks.every((m) => m.length === 2 && m.every(Number.isFinite))) {
    return { kind: "edges", start: marks[0] as Mark, end: marks[1] as Mark };
  }
  return PRESETS.view;
};

/** Position dans le document, sans tenir compte des transform (offsetTop les ignore). */
const documentTop = (el: Element) => {
  if (!(el instanceof HTMLElement)) return el.getBoundingClientRect().top + window.scrollY;
  let y = 0;
  for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) {
    y += n.offsetTop;
  }
  return y;
};

type Scrub = {
  el: HTMLElement | SVGElement;
  range: Range;
  start: number;
  end: number;
  p: number;
  live: boolean;
};

/* ------------------------------------------------------------------ */
/* Moteur                                                              */
/* ------------------------------------------------------------------ */

export type Motion = {
  /** À appeler quand le contenu de la page a changé (navigation). */
  refresh: () => void;
  /** Joue le rideau puis change de page. */
  navigate: (href: string) => void;
  /** La nouvelle page est affichée. */
  routeChanged: () => void;
  destroy: () => void;
};

type Options = {
  /** Change de page (routeur Next). */
  push: (href: string) => void;
  curtain: HTMLElement | null;
  cursor: HTMLElement | null;
  /** Pointeur fin avec survol : smooth scroll, curseur, boutons magnétiques. */
  fine: boolean;
};

const COVER_MS = 620;
const REVEAL_MS = 760;
/** Un élément se révèle quand son haut passe au-dessus de cette fraction de la hauteur de l'écran. */
const REVEAL_LINE = 0.92;

/** Les adresses gérées par l'application (le reste — fichiers, API — suit le lien normalement). */
const isPage = (pathname: string) => pathname === "/" || pathname.startsWith("/projets/");

const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function createMotion({ push, curtain, cursor, fine }: Options): Motion {
  const html = document.documentElement;
  const cleanups: (() => void)[] = [];
  const listen = <K extends keyof WindowEventMap>(
    type: K,
    handler: (event: WindowEventMap[K]) => void,
    options?: AddEventListenerOptions | boolean,
  ) => {
    window.addEventListener(type, handler, options);
    cleanups.push(() => window.removeEventListener(type, handler, options));
  };

  let lenis: Lenis | null = null;
  let destroyed = false;

  /* ---------- Mesures de l'écran (stables quand la barre d'adresse mobile bouge) ---------- */
  const probe = document.createElement("div");
  probe.setAttribute("aria-hidden", "true");
  probe.style.cssText =
    "position:fixed;top:0;left:0;width:0;height:100svh;visibility:hidden;pointer-events:none";
  const probeLarge = probe.cloneNode() as HTMLDivElement;
  probeLarge.style.height = "100lvh";
  document.body.append(probe, probeLarge);
  cleanups.push(() => {
    probe.remove();
    probeLarge.remove();
  });

  let viewport = 0;
  let maxScroll = 0;

  /* ---------- Progression au défilement ---------- */
  let scrubs: Scrub[] = [];
  let lastY = -1;
  let lastDirY = 0;

  let measured: HTMLElement[] = [];

  /* ---------- Décor qui suit le pointeur : [data-tilt] → --tx, --ty (de -1 à 1) ---------- */
  const tilted = new Set<HTMLElement | SVGElement>();
  const tiltObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const el = entry.target as HTMLElement | SVGElement;
      if (entry.isIntersecting) tilted.add(el);
      else tilted.delete(el);
    }
  });
  cleanups.push(() => tiltObserver.disconnect());
  const untilt = () => {
    for (const el of tilted) {
      el.style.removeProperty("--tx");
      el.style.removeProperty("--ty");
    }
  };

  /* ---------- Tracés SVG : [data-draw] ---------- */
  let draws: SVGGeometryElement[] = [];
  const drawPen = document.createElementNS("http://www.w3.org/2000/svg", "path");
  /**
   * Longueur à l'écran ÷ longueur propre. getPointAtLength coûte cher (0,3 ms par point dans Chrome) :
   * on ne l'emploie qu'en dernier recours.
   */
  const screenRatio = (el: SVGGeometryElement, m: DOMMatrix) => {
    const sx = Math.hypot(m.a, m.b);
    const sy = Math.hypot(m.c, m.d);
    // Agrandi sans être déformé : le rapport est l'échelle elle-même.
    if (Math.abs(sx - sy) < 1e-4 * sx && Math.abs(m.a * m.c + m.b * m.d) < 1e-4 * sx * sy) return sx;
    // Un tracé non affiché (display: none) n'a pas de longueur dans certains navigateurs.
    let length = 0;
    try {
      length = el.getTotalLength();
    } catch {
      return 0;
    }
    if (!(length > 0)) return 0;
    const d = el.getAttribute("d") ?? "";
    // Droites et courbes de Bézier : on mesure le tracé déformé d'un coup. Une translation ne change pas
    // une longueur, donc le même calcul vaut pour les commandes absolues et relatives.
    if (d && !/[^mlcsqtz\d\s.,+-]/i.test(d)) {
      drawPen.setAttribute(
        "d",
        d.replace(
          /([+-]?(?:\d+\.?\d*|\.\d+))[\s,]*([+-]?(?:\d+\.?\d*|\.\d+))/g,
          (_, x, y) => `${x * m.a + y * m.c} ${x * m.b + y * m.d} `,
        ),
      );
      const onScreen = drawPen.getTotalLength();
      if (onScreen > 0) return onScreen / length;
    }
    // Arc déformé : somme de cordes, mesurée de la même façon dans les deux repères (l'erreur s'annule).
    const STEPS = 32;
    let onScreen = 0;
    let own = 0;
    let last: DOMPoint | null = null;
    for (let i = 0; i <= STEPS; i++) {
      const pt = el.getPointAtLength((length * i) / STEPS);
      if (last) {
        const dx = pt.x - last.x;
        const dy = pt.y - last.y;
        own += Math.hypot(dx, dy);
        onScreen += Math.hypot(dx * m.a + dy * m.c, dx * m.b + dy * m.d);
      }
      last = pt;
    }
    return own > 0 ? onScreen / own : 0;
  };
  /**
   * Un tracé à épaisseur constante (vector-effect: non-scaling-stroke) est dessiné dans le repère de
   * l'écran : ses tirets se comptent en pixels d'écran, alors que pathLength="1" reste rapporté à la
   * longueur du tracé dans son propre repère. Dès que le SVG est agrandi, réduit ou étiré, « 1 » ne
   * couvre plus exactement le tracé (un SVG étiré de 35 % ne se dessine qu'aux trois quarts).
   * On donne donc au CSS le rapport des deux longueurs (--k) : le tracé se dessine juste, quelle que
   * soit la taille du SVG.
   */
  const drawFit = new WeakMap<SVGGeometryElement, { key: string; k: string }>();
  const fitDraws = () => {
    // Tout lire, puis tout écrire : alterner forcerait un recalcul des styles par tracé.
    const factors = draws.map((el) => {
      let k = "1";
      if (getComputedStyle(el).getPropertyValue("vector-effect") === "non-scaling-stroke") {
        const m = el.getCTM();
        const key = m ? `${m.a} ${m.b} ${m.c} ${m.d}` : "";
        const known = drawFit.get(el);
        if (known && known.key === key) {
          k = known.k;
        } else {
          const ratio = m ? screenRatio(el, m) : 0;
          // Le léger surplus (0,2 %) garantit qu'une boucle se ferme et qu'un tracé à zéro ne laisse rien paraître.
          if (ratio > 0) k = String(Math.ceil(ratio * 1.002 * 10000) / 10000);
          drawFit.set(el, { key, k });
        }
      }
      return k;
    });
    draws.forEach((el, i) => {
      if (el.style.getPropertyValue("--k") !== factors[i]) el.style.setProperty("--k", factors[i]);
    });
  };

  const measure = () => {
    viewport = probe.offsetHeight || html.clientHeight;
    fitDraws();
    // 1. [data-measure] : dimensions utiles au CSS (--w, --h, et --sw la largeur du contenu défilable).
    const sizes = measured.map(
      (el) => [`${el.offsetWidth}px`, `${el.offsetHeight}px`, `${el.scrollWidth}px`] as const,
    );
    measured.forEach((el, i) => {
      (["--w", "--h", "--sw"] as const).forEach((name, k) => {
        if (el.style.getPropertyValue(name) !== sizes[i][k]) el.style.setProperty(name, sizes[i][k]);
      });
    });
    // 2. Piles de cartes : hauteur à laquelle chaque carte se colle (lue avant de les remettre dans le flux).
    const stickTops = scrubs.map((s) =>
      s.range.kind === "stack" ? parseFloat(getComputedStyle(s.el).top) || 0 : 0,
    );
    // 3. Les blocs « sticky » sont remis dans le flux le temps de la mesure : on lit leur position
    // d'origine, pas celle où ils sont collés (aucune image n'est affichée entre-temps).
    html.setAttribute("data-measuring", "");
    const large = Math.max(probeLarge.offsetHeight, window.innerHeight, viewport);
    maxScroll = Math.max(0, html.scrollHeight - large);
    scrubs.forEach((s, i) => {
      let start = 0;
      let end = maxScroll;
      if (s.range.kind !== "page") {
        const top = documentTop(s.el);
        const height =
          s.el instanceof HTMLElement ? s.el.offsetHeight : s.el.getBoundingClientRect().height;
        if (s.range.kind === "pin") {
          const sticky =
            s.el.querySelector<HTMLElement>("[data-pin-sticky]") ??
            (s.el.firstElementChild as HTMLElement | null);
          start = top;
          end = top + height - (sticky?.offsetHeight ?? viewport);
        } else if (s.range.kind === "stack") {
          // La carte suivante arrive par le bas de l'écran et vient se coller au même endroit.
          const next = s.el.nextElementSibling as HTMLElement | null;
          const nextTop = next ? documentTop(next) : top + height;
          // Début : la carte est collée ET la suivante est entrée dans l'écran.
          start = Math.max(top - stickTops[i], nextTop - viewport);
          end = nextTop - stickTops[i];
        } else {
          start = s.range.fromTop
            ? 0
            : top + s.range.start[0] * height - s.range.start[1] * viewport;
          end = top + s.range.end[0] * height - s.range.end[1] * viewport;
        }
      }
      // Tout en bas de page, chaque animation doit être terminée : la fin ne dépasse pas
      // ce que la page permet d'atteindre.
      end = Math.min(end, maxScroll);
      if (end - start < 1) start = end - 1;
      s.start = start;
      s.end = end;
    });
    markReveals();
    html.removeAttribute("data-measuring");
    lastY = -1;
  };

  const update = () => {
    const y = window.scrollY;
    if (y === lastY) return;
    // Sens du défilement (en-tête qui s'efface) : on ignore les micro-mouvements.
    if (lastY >= 0 && Math.abs(y - lastDirY) > 6) {
      const dir = y > lastDirY ? "down" : "up";
      if (html.dataset.dir !== dir) html.dataset.dir = dir;
      lastDirY = y;
    }
    const scrolled = y > 8;
    if (scrolled !== html.hasAttribute("data-scrolled")) {
      html.toggleAttribute("data-scrolled", scrolled);
    }
    lastY = y;
    for (const s of scrubs) {
      const raw = (y - s.start) / (s.end - s.start);
      const p = raw <= 0 ? 0 : raw >= 1 ? 1 : Math.round(raw * 10000) / 10000;
      if (p !== s.p) {
        s.p = p;
        s.el.style.setProperty("--p", String(p));
      }
      const live = p > 0 && p < 1;
      if (live !== s.live) {
        s.live = live;
        s.el.toggleAttribute("data-live", live);
      }
    }
    // Révélations : ce que le bas de l'écran a dépassé est montré dans la même image que le défilement.
    // (L'observateur d'intersection fait le même travail, mais il peut répondre une ou plusieurs images
    // plus tard sur une machine chargée : un titre resterait caché alors qu'il est déjà à l'écran.)
    if (revealMarks.length) {
      const line = y + viewport * REVEAL_LINE;
      let kept = 0;
      for (const mark of revealMarks) {
        if (mark.top > line) revealMarks[kept++] = mark;
        else if (pending.has(mark.el)) reveal(mark.el);
      }
      revealMarks.length = kept;
    }
    if (pending.size && y >= maxScroll - 4) revealVisible();
  };

  /* ---------- Révélations à l'entrée dans l'écran : [data-reveal] → [data-in] ---------- */
  const pending = new Set<Element>();
  /** Position d'origine (dans le document) de chaque élément encore à révéler. */
  let revealMarks: { el: Element; top: number }[] = [];
  const markReveals = () => {
    // Un élément sans boîte (masqué, ou dans un <details> fermé) n'a pas de position : il reste à
    // l'observateur, qui le révélera quand il s'affichera.
    revealMarks = [...pending]
      .filter((el) => el.getClientRects().length > 0)
      .map((el) => ({ el, top: documentTop(el) }));
  };
  const reveal = (el: Element) => {
    // Arrivé à l'écran avant son tour : on le découpe avant de le montrer.
    const queued = splitQueue.findIndex((item) => item.el === el);
    if (queued >= 0) {
      const [{ el: text, types }] = splitQueue.splice(queued, 1);
      splitText(text, types);
      void text.offsetWidth;
    }
    el.setAttribute("data-in", "");
    pending.delete(el);
    observer.unobserve(el);
  };
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) if (entry.isIntersecting) reveal(entry.target);
    },
    { rootMargin: `0px 0px -${Math.round((1 - REVEAL_LINE) * 100)}% 0px`, threshold: 0.01 },
  );
  cleanups.push(() => observer.disconnect());
  /** Tout en bas de page, un élément peut ne jamais dépasser le seuil : on révèle ce qui est à l'écran. */
  const revealVisible = () => {
    for (const el of [...pending]) {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) reveal(el);
    }
  };

  /* ---------- Découpe du texte en lignes, mots ou lettres ---------- */
  let splits: { el: Element; split: SplitText }[] = [];
  const HEADING = /^H[1-6]$/;
  const splitText = (el: HTMLElement, types: string[]) => {
    const lines = types.includes("lines");
    const split = SplitText.create(el, {
      type: types.join(","),
      mask: lines ? "lines" : undefined,
      linesClass: "line",
      wordsClass: "word",
      charsClass: "char",
      propIndex: true,
      autoSplit: lines,
      // Titres : la phrase entière reste lue d'un trait (aria-label). Ailleurs, le texte reste tel quel.
      aria: HEADING.test(el.tagName) ? "auto" : "none",
      onSplit: (self: SplitText) => {
        el.style.setProperty("--lines", String(self.lines.length));
        el.style.setProperty("--words", String(self.words.length));
        el.style.setProperty("--chars", String(self.chars.length));
        el.setAttribute("data-split-ready", "");
      },
    });
    splits.push({ el, split });
  };

  const SPLIT_REVEALS = ["lines", "words", "chars"];
  /** Textes hors de l'écran, encore à découper. */
  let splitQueue: { el: HTMLElement; types: string[] }[] = [];
  let splitTimer = 0;
  const splitSoon = () => {
    clearTimeout(splitTimer);
    if (!splitQueue.length || destroyed) return;
    splitTimer = window.setTimeout(() => {
      const next = splitQueue.shift();
      if (next?.el.isConnected) splitText(next.el, next.types);
      splitSoon();
    }, 16);
  };
  cleanups.push(() => clearTimeout(splitTimer));

  /* ---------- Lecture de la page ---------- */
  /** Révélations : on commence à guetter l'entrée à l'écran des éléments [data-reveal]. */
  const collectReveals = () => {
    pending.clear();
    observer.disconnect();
    document.querySelectorAll("[data-reveal]:not([data-in])").forEach((el) => {
      pending.add(el);
      observer.observe(el);
    });
  };
  /** Même chose quand la page est déjà mesurée (rideau qui se lève). */
  const watchReveals = () => {
    collectReveals();
    html.setAttribute("data-measuring", "");
    markReveals();
    html.removeAttribute("data-measuring");
  };

  /** Découpe les textes et mesure les éléments pilotés par le défilement. */
  const prepare = () => {
    // Texte : on découpe d'abord (cela ne change pas la mise en page).
    splitQueue.length = 0;
    splits = splits.filter(({ el, split }) => {
      if (el.isConnected) return true;
      split.kill();
      return false;
    });
    const known = new Set(splits.map((s) => s.el));
    document
      .querySelectorAll<HTMLElement>("[data-split], [data-reveal]")
      .forEach((el) => {
        if (known.has(el)) return;
        const types = (el.dataset.split ?? el.dataset.reveal ?? "")
          .split(",")
          .map((t) => t.trim())
          .filter((t) => SPLIT_REVEALS.includes(t));
        if (types.length) splitQueue.push({ el, types });
      });
    // Ce qui est à l'écran ou juste dessous tout de suite, le reste par petites tranches : découper toute la
    // page d'un coup bloquerait le téléphone au moment où elle s'ouvre.
    const near = window.innerHeight * 1.5;
    const boxes = splitQueue.map(({ el }) => el.getBoundingClientRect());
    const now = splitQueue.filter((_, i) => boxes[i].top < near && boxes[i].bottom > -near);
    splitQueue = splitQueue.filter((item) => !now.includes(item));
    now.forEach(({ el, types }) => splitText(el, types));
    splitSoon();

    measured = [...document.querySelectorAll<HTMLElement>("[data-measure]")];
    tiltObserver.disconnect();
    tilted.clear();
    if (fine) {
      document
        .querySelectorAll<HTMLElement | SVGElement>("[data-tilt]")
        .forEach((el) => tiltObserver.observe(el));
    }
    draws = [...document.querySelectorAll<SVGGeometryElement>("[data-draw]")].filter(
      (el) => typeof el.getTotalLength === "function",
    );
    scrubs = [...document.querySelectorAll<HTMLElement | SVGElement>("[data-scrub]")].map(
      (el) => ({
        el,
        range: parseRange(el.dataset.scrub),
        start: 0,
        end: 1,
        p: -1,
        live: false,
      }),
    );
    measure();
    update();
  };

  const scan = (instant: boolean) => {
    // Avant la mesure : elle relève aussi la position des éléments à révéler, en une seule passe.
    collectReveals();
    prepare();
    // Le garde-fou a déjà tout montré (démarrage lent) : ce qui est à l'écran reste en place.
    if (instant) revealVisible();
  };

  /* ---------- Redimensionnement, polices, images : on remesure ---------- */
  let measureQueued = false;
  const queueMeasure = () => {
    if (measureQueued || destroyed) return;
    measureQueued = true;
    requestAnimationFrame(() => {
      measureQueued = false;
      if (destroyed) return;
      measure();
      update();
    });
  };
  const resizeObserver = new ResizeObserver(queueMeasure);
  resizeObserver.observe(document.body);
  cleanups.push(() => resizeObserver.disconnect());
  listen("resize", queueMeasure);
  listen("load", queueMeasure);
  document.fonts.ready.then(queueMeasure);

  listen("scroll", update, { passive: true });

  /* ---------- Smooth scroll (pointeur fin seulement ; le tactile garde le défilement natif) ---------- */
  if (fine) {
    import("lenis").then(({ default: LenisClass }) => {
      if (destroyed) return;
      lenis = new LenisClass({
        // La boucle de Lenis s'arrête d'elle-même dès que le défilement est au repos.
        autoRaf: true,
        // Même réglage que le site de référence : un cran de molette est rattrapé à 90 % en 0,36 s.
        // C'est la seule inertie du site : rien d'autre n'ajoute de retard par-dessus.
        lerp: 0.1,
        wheelMultiplier: 1,
        stopInertiaOnNavigate: true,
      });
      // Même image que le défilement : pas d'attente de l'événement « scroll » natif.
      lenis.on("scroll", update);
    });
    cleanups.push(() => lenis?.destroy());
  }

  /* ---------- Boutons magnétiques et curseur ---------- */
  if (fine) {
    let magnet: HTMLElement | null = null;
    let magnetBox: DOMRect | null = null;
    const release = () => {
      if (!magnet) return;
      magnet.style.removeProperty("--mx");
      magnet.style.removeProperty("--my");
      magnet = null;
      magnetBox = null;
    };
    let cursorShown = false;
    listen(
      "pointermove",
      (event) => {
        if (event.pointerType === "touch") return;
        const target = event.target instanceof Element ? event.target : null;
        const next = target?.closest<HTMLElement>("[data-magnetic]") ?? null;
        if (next !== magnet) {
          release();
          magnet = next;
          if (magnet) {
            // Boîte au repos : on retire le déplacement en cours pour ne pas courir après soi-même.
            const box = magnet.getBoundingClientRect();
            const style = getComputedStyle(magnet);
            const dx = parseFloat(style.getPropertyValue("--mx")) || 0;
            const dy = parseFloat(style.getPropertyValue("--my")) || 0;
            magnetBox = new DOMRect(box.x - dx, box.y - dy, box.width, box.height);
          }
        }
        if (magnet && magnetBox) {
          const strength = parseFloat(magnet.dataset.magnetic || "") || 0.32;
          const x = (event.clientX - (magnetBox.x + magnetBox.width / 2)) * strength;
          const y = (event.clientY - (magnetBox.y + magnetBox.height / 2)) * strength;
          magnet.style.setProperty("--mx", `${x.toFixed(1)}px`);
          magnet.style.setProperty("--my", `${y.toFixed(1)}px`);
        }
        if (tilted.size) {
          const tx = ((event.clientX / window.innerWidth) * 2 - 1).toFixed(3);
          const ty = ((event.clientY / window.innerHeight) * 2 - 1).toFixed(3);
          for (const el of tilted) {
            el.style.setProperty("--tx", tx);
            el.style.setProperty("--ty", ty);
          }
        }
        if (cursor) {
          cursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
          if (!cursorShown) {
            cursorShown = true;
            cursor.setAttribute("data-on", "");
          }
          const zone = target?.closest<HTMLElement>("[data-cursor]");
          const mode =
            zone?.dataset.cursor ||
            (target?.closest("a, button, summary, label, select, input, textarea") ? "link" : "");
          if (cursor.dataset.mode !== mode) {
            cursor.dataset.mode = mode;
            const label = cursor.querySelector(".cursor-label");
            if (label) label.textContent = zone?.dataset.cursorLabel ?? "";
          }
        }
      },
      { passive: true },
    );
    const hide = () => {
      release();
      untilt();
      cursorShown = false;
      cursor?.removeAttribute("data-on");
    };
    document.documentElement.addEventListener("mouseleave", hide);
    listen("blur", hide);
    cleanups.push(() => {
      document.documentElement.removeEventListener("mouseleave", hide);
      hide();
    });
  }

  /* ---------- Transitions de page : rideau ---------- */
  let navigating = false;
  let aborted = false;
  let arrived: (() => void) | null = null;
  /** Page que l'on quitte pendant une transition. */
  let leaving = "";

  /** Sous le rideau fermé, ni le clavier ni les lecteurs d'écran n'agissent sur la page cachée. */
  const setInert = (on: boolean) => {
    document
      .querySelectorAll<HTMLElement>(".skip-link, .topbar, #content, .footer")
      .forEach((el) => (el.inert = on));
  };

  const setCurtain = (state: "idle" | "cover" | "reveal") => {
    curtain?.setAttribute("data-state", state);
    if (state === "idle") html.removeAttribute("data-transition");
    else html.dataset.transition = state;
    // Tant que le rideau cache la page, ses animations d'arrivée attendent ([data-hold]).
    if (state === "cover") html.setAttribute("data-hold", "");
    if (state === "idle") html.removeAttribute("data-hold");
  };

  const toTarget = (hash: string) => {
    const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
    if (lenis) {
      // Lenis garde un quart de seconde la hauteur de l'ancienne page : on la lui fait relire avant de placer la nouvelle.
      lenis.resize();
      // Le décalage sous l'en-tête vient du CSS (scroll-padding-top), que Lenis lit comme le navigateur.
      lenis.scrollTo(target ?? 0, { immediate: true, force: true });
    } else if (target) {
      target.scrollIntoView({ behavior: "instant" as ScrollBehavior, block: "start" });
    } else {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
  };

  const liftCurtain = async () => {
    setCurtain("reveal");
    // Le rideau découvre le haut de la page en dernier : les animations d'arrivée partent à mi-course.
    await wait(REVEAL_MS * 0.42);
    html.removeAttribute("data-hold");
    watchReveals();
    await wait(REVEAL_MS * 0.58);
    setCurtain("idle");
    navigating = false;
  };

  const navigate = async (href: string) => {
    if (navigating) return;
    const url = new URL(href, location.href);
    leaving = location.pathname;
    navigating = true;
    aborted = false;
    setCurtain("cover");
    setInert(true);
    await wait(COVER_MS);
    // Retour arrière avant l'arrivée : le visiteur a changé d'avis, on rouvre sans l'emmener.
    const stay = () => {
      setInert(false);
      prepare();
      update();
      return liftCurtain();
    };
    if (aborted) return stay();
    const landed = new Promise<void>((resolve) => (arrived = resolve));
    push(url.pathname + url.search + url.hash);
    // Réseau en panne : on ne laisse pas le rideau fermé, le navigateur prend le relais.
    const fallback = setTimeout(() => location.assign(url.href), 7000);
    await landed;
    clearTimeout(fallback);
    arrived = null;
    if (aborted) return stay();
    await nextFrame();
    setInert(false);
    prepare();
    toTarget(url.hash);
    update();
    const main = document.getElementById("content");
    if (main && !main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
    main?.focus({ preventScroll: true });
    await nextFrame();
    return liftCurtain();
  };

  listen("popstate", () => {
    if (!navigating) return;
    aborted = true;
    // La page demandée n'a pas encore répondu : personne d'autre ne rouvrirait le rideau.
    if (location.pathname === leaving) arrived?.();
  });
  // Au clavier, un élément atteint avant d'avoir été révélé se montre tout de suite.
  listen("focusin", (event) => {
    const hidden = event.target instanceof Element ? event.target.closest("[data-reveal]") : null;
    if (hidden && pending.has(hidden)) reveal(hidden);
  });
  // Page ressortie du cache du navigateur (retour arrière après un chargement complet) : jamais de rideau resté fermé.
  listen("pageshow", (event) => {
    if (!event.persisted) return;
    setCurtain("idle");
    setInert(false);
    navigating = false;
  });

  /** Ancre de la page en cours : on glisse jusqu'à la section et l'adresse prend le « #section ». */
  const toAnchor = (url: URL) => {
    const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!target) return false;
    if (url.hash !== location.hash) history.pushState(null, "", url.hash);
    if (lenis) lenis.scrollTo(target);
    else target.scrollIntoView({ behavior: "smooth", block: "start" });
    // Le clavier repart de la section atteinte.
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    return true;
  };

  /** Lien vers la page en cours, sans ancre (le logo sur l'accueil) : on remonte en haut. */
  const toTop = (url: URL) => {
    if (location.hash) history.pushState(null, "", url.pathname + url.search);
    if (lenis) lenis.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: "smooth" });
    return true;
  };

  listen(
    "click",
    (event) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link =
        event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin) return;
      // Même page, même si l'adresse d'arrivée porte des paramètres (« ?utm_source=… ») que le lien n'a pas :
      // sans cela, le rideau se fermerait en attendant une autre page qui n'arrive jamais.
      if (url.pathname === location.pathname && (!url.search || url.search === location.search)) {
        // Le lien (natif ou Next) voit l'événement annulé et laisse la main.
        if (url.hash ? toAnchor(url) : toTop(url)) event.preventDefault();
        return;
      }
      if (!curtain || !isPage(url.pathname)) return;
      // Autre page : le rideau conduit la navigation.
      event.preventDefault();
      navigate(url.href);
    },
    true,
  );

  /* ---------- Démarrage ---------- */
  const slowStart = html.dataset.motion !== "on";
  if (slowStart) {
    // Le garde-fou est passé : on prépare l'état avant de rallumer les animations, sans à-coup.
    html.dataset.motion = "ready";
    scan(true);
  } else {
    scan(false);
    html.dataset.motion = "ready";
  }

  return {
    refresh: () => scan(false),
    navigate,
    routeChanged: () => {
      if (arrived) arrived();
      // Retour / avance du navigateur : pas de rideau, on relit simplement la nouvelle page.
      else requestAnimationFrame(() => !destroyed && scan(false));
    },
    destroy: () => {
      destroyed = true;
      cleanups.forEach((fn) => fn());
      splits.forEach(({ split }) => split.revert());
      splits = [];
      scrubs.forEach((s) => {
        s.el.style.removeProperty("--p");
        s.el.removeAttribute("data-live");
      });
      document.querySelectorAll("[data-in]").forEach((el) => el.removeAttribute("data-in"));
      document.querySelectorAll("[data-split-ready]").forEach((el) => el.removeAttribute("data-split-ready"));
      setCurtain("idle");
      setInert(false);
      html.removeAttribute("data-hold");
      delete html.dataset.dir;
      html.removeAttribute("data-scrolled");
      delete html.dataset.motion;
    },
  };
}
