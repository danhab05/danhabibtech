import { test, expect } from "@playwright/test";
import {
  countAnimationFrames,
  framesDuring,
  hiddenTexts,
  maxScroll,
  motionReady,
  noHorizontalOverflow,
  scrollToY,
  settled,
} from "./helpers";

// Contrat du site « piloté par le défilement » (demande de Dan du 23/12/2026, style landonorris.com).
// Repères posés par le socle d'animation :
//   html[data-motion="on" | "ready"]  animations actives (absent : sans JS, mouvement réduit, ou garde-fou)
//   html.lenis                        smooth scroll actif (pointeur fin seulement)
//   [data-scrub]                      élément synchronisé au défilement (réversible)
//   [data-draw]                       tracé SVG qui se dessine
//   [data-pin]                        scène épinglée (position: sticky)
//   [data-magnetic]                   bouton magnétique
//   .cursor                           curseur personnalisé (pointeur fin seulement)
//   .curtain[data-state]              rideau de transition : idle → cover → reveal → idle

const IDENTITY = /^(none|matrix\(1, 0, 0, 1, 0, 0\))$/;

test("the hero is readable at once, without a preloader", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  // Animation d'entrée courte, en CSS : le titre n'attend pas le JavaScript.
  await expect
    .poll(() => hiddenTexts(page, "h1"), { timeout: 2000 })
    .toEqual([]);
  await motionReady(page);
  const lcp = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          resolve(entries[entries.length - 1].startTime);
        }).observe({ type: "largest-contentful-paint", buffered: true });
        setTimeout(() => resolve(-1), 1500);
      }),
  );
  expect(lcp).toBeGreaterThan(0);
  expect(lcp).toBeLessThan(2000);
});

test("if the scripts never load, the page still shows everything", async ({
  page,
}) => {
  await page.route("**/_next/static/chunks/**", (route) => route.abort());
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect
    .poll(() => hiddenTexts(page, "h1"), { timeout: 2500 })
    .toEqual([]);
  // Garde-fou : sans application, le drapeau d'animation tombe et tout s'affiche.
  await expect
    .poll(() => hiddenTexts(page, "h1, h2, h3, summary, .project-summary"), {
      timeout: 8000,
    })
    .toEqual([]);
});

test("smooth scroll on fine pointers, native scroll on touch", async ({
  page,
}, info) => {
  await page.goto("/");
  await motionReady(page);
  const smooth = () =>
    page.evaluate(() => document.documentElement.classList.contains("lenis"));
  if (info.project.name === "mobile") {
    expect(await smooth()).toBe(false);
    return;
  }
  expect(await smooth()).toBe(true);
  await page.mouse.move(720, 450);
  await page.mouse.wheel(0, 900);
  // Inertie : la page continue de glisser après le coup de molette, puis s'arrête à la bonne position.
  await expect
    .poll(() => page.evaluate(() => Math.round(window.scrollY)), { timeout: 4000 })
    .toBeGreaterThan(850);
  expect(await page.evaluate(() => Math.round(window.scrollY))).toBeLessThan(960);
});

test("nothing animates while the page is at rest", async ({ page }) => {
  await countAnimationFrames(page);
  await page.goto("/");
  await motionReady(page);
  await page.waitForTimeout(3500);
  // Leçon assia.school : pas de boucle permanente, le téléphone ne recalcule rien quand on ne défile pas.
  expect(await framesDuring(page, 2000)).toBeLessThanOrEqual(3);
  expect(
    await page.evaluate(
      () => document.getAnimations().filter((a) => a.playState === "running").length,
    ),
  ).toBe(0);
  // Après un défilement, tout se rendort.
  await scrollToY(page, 2600);
  await page.waitForTimeout(3500);
  expect(await framesDuring(page, 2000)).toBeLessThanOrEqual(3);
});

test("scroll-scrubbed elements follow the scroll both ways", async ({ page }) => {
  await page.goto("/");
  await motionReady(page);
  const top = await settled(page, "[data-scrub]");
  expect(top.length).toBeGreaterThanOrEqual(6);
  await scrollToY(page, 1500);
  const down = await settled(page, "[data-scrub]");
  expect(down).not.toEqual(top);
  // On remonte : l'animation se rejoue à l'envers et retrouve exactement son état de départ.
  await scrollToY(page, 0);
  expect(await settled(page, "[data-scrub]")).toEqual(top);
});

test("SVG paths draw themselves as the page scrolls", async ({ page }) => {
  await page.goto("/");
  await motionReady(page);
  const undrawn = () =>
    page.evaluate(
      () =>
        [...document.querySelectorAll("[data-draw]")].filter(
          (p) => Math.abs(parseFloat(getComputedStyle(p).strokeDashoffset) || 0) > 0.01,
        ).length,
    );
  expect(await page.locator("[data-draw]").count()).toBeGreaterThanOrEqual(4);
  await settled(page, "[data-draw]");
  expect(await undrawn()).toBeGreaterThanOrEqual(1);
  await scrollToY(page, await maxScroll(page));
  await settled(page, "[data-draw]");
  expect(await undrawn()).toBe(0);
});

test("titles come out of a mask when they enter the viewport", async ({ page }) => {
  await page.goto("/");
  await motionReady(page);
  // Sous la ligne de flottaison, le titre attend dans son masque.
  expect(await hiddenTexts(page, "#services h2")).not.toEqual([]);
  await page.locator("#services h2").scrollIntoViewIfNeeded();
  await expect
    .poll(() => hiddenTexts(page, "#services h2"), { timeout: 4000 })
    .toEqual([]);
  // Le titre est découpé en lignes, chacune dans son masque.
  expect(await page.locator("#services h2 .line").count()).toBeGreaterThan(0);
  // Les lecteurs d'écran lisent toujours la phrase entière.
  await expect(
    page.getByRole("heading", { name: "Ce que nous pouvons faire pour vous" }),
  ).toHaveCount(1);
});

test("custom cursor and magnetic buttons, for fine pointers only", async ({
  page,
}, info) => {
  await page.goto("/");
  await motionReady(page);
  const cursor = page.locator(".cursor");
  if (info.project.name === "mobile") {
    await expect(cursor).toHaveCount(0);
    return;
  }
  await expect(cursor).toHaveCount(1);
  await page.mouse.move(400, 300);
  await page.mouse.move(420, 320, { steps: 6 });
  await expect
    .poll(
      async () => {
        const b = await cursor.boundingBox();
        return b ? Math.hypot(b.x + b.width / 2 - 420, b.y + b.height / 2 - 320) : 999;
      },
      { timeout: 3000 },
    )
    .toBeLessThan(24);

  const magnet = page.locator("[data-magnetic]").first();
  await expect(magnet).toBeVisible();
  const box = (await magnet.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.75, {
    steps: 8,
  });
  await expect
    .poll(() => magnet.evaluate((el) => getComputedStyle(el).transform), {
      timeout: 2000,
    })
    .not.toMatch(IDENTITY);
  await page.mouse.move(6, 400, { steps: 8 });
  await expect
    .poll(() => magnet.evaluate((el) => getComputedStyle(el).transform), {
      timeout: 3000,
    })
    .toMatch(IDENTITY);
});

test("opening a project plays the curtain, and going back returns to the list", async ({
  page,
}) => {
  await page.goto("/");
  await motionReady(page);
  const link = page.locator('.project-card a[href="/projets/blg-immobilier"]').first();
  await link.scrollIntoViewIfNeeded();
  await settled(page, "[data-scrub]");
  const before = await page.evaluate(() => Math.round(window.scrollY));
  expect(before).toBeGreaterThan(600);

  const states: string[] = [];
  await page.exposeFunction("__curtainState", (s: string) => {
    states.push(s);
  });
  await page.evaluate(() => {
    const curtain = document.querySelector(".curtain")!;
    new MutationObserver(() =>
      (
        window as unknown as { __curtainState: (s: string | null) => void }
      ).__curtainState(curtain.getAttribute("data-state")),
    ).observe(curtain, { attributes: true, attributeFilter: ["data-state"] });
  });

  await link.click();
  await expect(page).toHaveURL(/\/projets\/blg-immobilier$/);
  await expect(page.locator("h1")).toContainText("BLG Immobilier");
  await expect(page.locator(".curtain")).toHaveAttribute("data-state", "idle");
  expect(states).toContain("cover");
  expect(states).toContain("reveal");
  await expect.poll(() => hiddenTexts(page, "h1"), { timeout: 4000 }).toEqual([]);
  expect(await page.evaluate(() => window.scrollY)).toBeLessThan(40);

  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator(".project-card")).toHaveCount(12);
  await expect(page.locator(".curtain")).toHaveAttribute("data-state", "idle");
  // On revient là où on était dans la liste, pas en haut de page.
  await expect
    .poll(() => page.evaluate(() => Math.round(window.scrollY)), { timeout: 5000 })
    .toBeGreaterThan(before - 500);
  expect(await page.evaluate(() => Math.round(window.scrollY))).toBeLessThan(
    before + 500,
  );
});

// Piège relevé pendant les essais : après un changement de page, le smooth scroll garde un instant
// la hauteur de l'ancienne page et s'arrête trop haut ; au retour, la position doit être rendue.
test("a link to a section of another page lands on it, back and forward restore the place", async ({
  page,
}) => {
  await page.goto("/projets/onzman");
  await motionReady(page);
  const link = page.locator('main a[href="/#contact"]').first();
  await link.scrollIntoViewIfNeeded();
  await settled(page, "[data-scrub]");
  const before = await page.evaluate(() => Math.round(window.scrollY));
  expect(before).toBeGreaterThan(200);

  const contactTop = () =>
    page.evaluate(() =>
      Math.round(document.getElementById("contact")!.getBoundingClientRect().top),
    );
  await link.click();
  await expect(page).toHaveURL(/\/#contact$/);
  await expect(page.locator(".curtain")).toHaveAttribute("data-state", "idle", {
    timeout: 8000,
  });
  const offset = await page.evaluate(() =>
    parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop),
  );
  expect(offset).toBeGreaterThan(40);
  // La section se cale juste sous l'en-tête, ou la page est arrivée en bas (dernière section).
  const landed = () =>
    page.evaluate((expected) => {
      const top = document.getElementById("contact")!.getBoundingClientRect().top;
      const atEnd =
        window.scrollY >= document.documentElement.scrollHeight - window.innerHeight - 2;
      return Math.abs(top - expected) <= 2 || (atEnd && top > expected);
    }, offset);
  await expect.poll(landed, { timeout: 4000 }).toBe(true);
  await expect(page.getByRole("heading", { name: "Parlons de votre projet" })).toBeInViewport();
  const arrival = await contactTop();

  await page.goBack();
  await expect(page).toHaveURL(/\/projets\/onzman$/);
  await expect(page.locator("h1")).toContainText("OnZman");
  await expect
    .poll(() => page.evaluate(() => Math.round(window.scrollY)), { timeout: 5000 })
    .toBeGreaterThan(before - 60);
  expect(await page.evaluate(() => Math.round(window.scrollY))).toBeLessThan(before + 60);

  await page.goForward();
  await expect(page).toHaveURL(/\/#contact$/);
  await expect.poll(contactTop, { timeout: 5000 }).toBeLessThanOrEqual(arrival + 60);
  expect(await contactTop()).toBeGreaterThanOrEqual(arrival - 60);
});

// Leçon de l'ancienne version animée (21 écrans sur ordinateur, 25 sur mobile) : les scènes
// animées ne rallongent pas la page. Plafond : la hauteur du site d'avant la refonte.
test("the page is not longer than before the redesign", async ({ page }, info) => {
  await page.goto("/");
  await motionReady(page);
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  expect(height).toBeLessThanOrEqual(info.project.name === "mobile" ? 15_500 : 11_400);
});

test("no horizontal overflow at any width, all along the page", async ({
  page,
}, info) => {
  test.setTimeout(180_000);
  // Fold : écran externe 344–390 px, écran interne 700–900 px.
  const widths =
    info.project.name === "mobile"
      ? [320, 344, 360, 390, 430]
      : [700, 768, 884, 1024, 1280, 1440, 1920];
  for (const width of widths) {
    await page.setViewportSize({ width, height: info.project.name === "mobile" ? 780 : 900 });
    for (const path of ["/", "/projets/blg-immobilier"]) {
      await page.goto(path);
      await motionReady(page);
      const end = await maxScroll(page);
      for (let i = 0; i <= 10; i++) {
        await page.evaluate((y) => window.scrollTo(0, y), Math.round((end * i) / 10));
        await page.waitForTimeout(120);
        expect(await noHorizontalOverflow(page), `${path} at ${width}px, step ${i}`).toBe(
          true,
        );
      }
    }
  }
});

test("the menu, the anchors and the keyboard keep working", async ({ page }, info) => {
  await page.goto("/");
  await motionReady(page);
  // Lien d'évitement : premier arrêt du clavier.
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip-link")).toBeFocused();

  if (info.project.name === "mobile") {
    const toggle = page.getByRole("button", { name: /menu/i });
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await page.getByRole("navigation").getByRole("link", { name: "Services" }).click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
  } else {
    await page.getByRole("navigation").getByRole("link", { name: "Services" }).click();
  }
  // L'ancre met à jour l'adresse et amène la section à l'écran.
  await expect(page).toHaveURL(/#services$/);
  await expect(page.locator("#services h2")).toBeInViewport();
});
