import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Depuis le 23/12/2026, Dan veut un site piloté par le défilement (style landonorris.com) :
// scroll-scrubbing, smooth scroll, tracés SVG, text reveal, parallaxe, curseur, transitions de page.
// Ce fichier remplace l'ancien test « anti-animation ». Seul interdit conservé : le préchargeur.

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const layout = read("app/layout.tsx");
const inlineScripts = [...layout.matchAll(/__html: `([^`]+)`/g)].map((m) =>
  m[1].replaceAll("\\\\", "\\"),
);

test("no blocking preloader is ever mounted", () => {
  const entry = read("app/page.tsx") + layout;
  assert.doesNotMatch(entry, /<(Preloader|Loader|Splash\w*)\b/);
});

test("the motion system is mounted once, from the root layout", () => {
  assert.match(layout, /<MotionRoot\b/);
});

test("the motion flag is a second inline script, placed after the brand script", () => {
  // tests/brand.test.mjs exécute le PREMIER script inline : il doit rester celui de la marque.
  assert.ok(inlineScripts.length >= 2, "brand script + motion script expected");
  assert.match(inlineScripts[0], /danhabib/);
  assert.match(inlineScripts[1], /prefers-reduced-motion/);
});

const runMotionScript = ({ reduced }) => {
  const documentElement = { dataset: {} };
  const timers = [];
  const matchMedia = (q) => ({
    matches: /prefers-reduced-motion/.test(q) ? reduced : false,
  });
  const setTimeout = (fn, ms) => {
    timers.push({ fn, ms });
    return timers.length;
  };
  new Function("window", "document", "matchMedia", "setTimeout", inlineScripts[1])(
    { matchMedia, setTimeout },
    { documentElement },
    matchMedia,
    setTimeout,
  );
  return { documentElement, timers };
};

test("the motion flag is set only when the visitor accepts motion", () => {
  assert.equal(runMotionScript({ reduced: false }).documentElement.dataset.motion, "on");
  assert.equal(runMotionScript({ reduced: true }).documentElement.dataset.motion, undefined);
  assert.equal(runMotionScript({ reduced: true }).timers.length, 0);
});

test("a failsafe shows the content if the app never boots", () => {
  const stuck = runMotionScript({ reduced: false });
  assert.equal(stuck.timers.length, 1);
  assert.ok(stuck.timers[0].ms <= 5000, "failsafe within 5 s");
  stuck.timers[0].fn();
  assert.equal(stuck.documentElement.dataset.motion, undefined);

  const booted = runMotionScript({ reduced: false });
  booted.documentElement.dataset.motion = "ready";
  booted.timers[0].fn();
  assert.equal(booted.documentElement.dataset.motion, "ready");
});

test("animation libraries stay limited to GSAP and Lenis", () => {
  const deps = Object.keys(JSON.parse(read("package.json")).dependencies);
  const allowed = ["next", "react", "react-dom", "gsap", "@gsap/react", "lenis"];
  assert.deepEqual(
    deps.filter((d) => !allowed.includes(d)),
    [],
  );
  assert.ok(deps.includes("gsap") && deps.includes("lenis"));
});
