import { test, expect } from "@playwright/test";
import { hiddenTexts, noHorizontalOverflow, PROJECT_PAGES } from "./helpers";

// Les transitions de page ont besoin de pages : chaque projet a la sienne, sous /projets/<slug>.
// Elles ne disent rien de plus que lib/data.ts (aucun chiffre ni affirmation nouvelle).

const titleOf = (html: string) =>
  (html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "").replaceAll("&amp;", "&");
const canonicalOf = (html: string) =>
  html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];

test("every project has its page, with its canonical and a title for each brand", async ({
  request,
}) => {
  for (const [slug, name] of Object.entries(PROJECT_PAGES)) {
    const res = await request.get(`/projets/${slug}`);
    expect(res.status(), slug).toBe(200);
    const html = await res.text();
    expect(titleOf(html), slug).toContain(name);
    expect(titleOf(html), slug).toMatch(/ \| NovaOr$/);
    expect(canonicalOf(html), slug).toBe(`https://novaor.fr/projets/${slug}`);

    // Sur danhabib.dev : même page, signée « Dan Habib », canonical vers novaor.fr.
    const dan = await (
      await request.get(`/projets/${slug}`, { headers: { host: "danhabib.dev" } })
    ).text();
    expect(titleOf(dan), slug).toContain(name);
    expect(titleOf(dan), slug).toMatch(/ \| Dan Habib$/);
    expect(canonicalOf(dan), slug).toBe(`https://novaor.fr/projets/${slug}`);
  }
  expect((await request.get("/projets/inconnu")).status()).toBe(404);
  const variant = await request.get("/dan/projets/onzman", {
    headers: { host: "novaor.fr" },
    maxRedirects: 0,
  });
  expect(variant.status()).toBe(308);
  expect(variant.headers().location).toMatch(/\/projets\/onzman$/);
});

test("project pages are listed for search engines and assistants", async ({
  request,
}) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const llms = await (await request.get("/llms.txt")).text();
  expect(sitemap).toContain("<loc>https://novaor.fr/</loc>");
  for (const slug of Object.keys(PROJECT_PAGES)) {
    expect(sitemap).toContain(`<loc>https://novaor.fr/projets/${slug}</loc>`);
    expect(llms).toContain(`https://novaor.fr/projets/${slug}`);
  }
});

test("a project page says what lib/data.ts says, nothing more", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/projets/blg-immobilier");
  await expect(page.locator("h1")).toContainText("BLG Immobilier");
  const main = page.locator("main");
  await expect(main).toContainText("Site d'immobilier neuf");
  await expect(main).toContainText("52 228");
  await expect(main).toContainText("logements neufs en ligne");
  await expect(main).toContainText("plus de 52 000 appartements et maisons neufs");
  await expect(main).toContainText("Avant, l'acheteur devait appeler l'agence");
  await expect(main).toContainText("Simulateurs PTZ et emprunt");
  await expect(main).toContainText("Supabase");
  await expect(
    page.locator('main a[href="https://www.blgimmobilier.fr/"]'),
  ).toHaveCount(1);
  await expect(page.locator("main .mock")).toHaveCount(1);
  // Retour à la liste et projet suivant.
  await expect(page.locator('main a[href="/#projets"]').first()).toBeVisible();
  await expect(page.locator('main a[href="/projets/crm-immobilier"]')).toHaveCount(1);
  const graph = JSON.parse(
    await page.locator('script[type="application/ld+json"]').first().innerText(),
  )["@graph"] as { "@type": string; name?: string }[];
  expect(graph.map((n) => n["@type"])).toEqual(
    expect.arrayContaining(["CreativeWork", "BreadcrumbList"]),
  );
  expect(errors).toEqual([]);
});

test("the header brand follows the domain on project pages too", async ({ page }) => {
  await page.goto("/projets/assia");
  await expect(page.locator(".topbar .brand-novaor img")).toBeVisible();
  await expect(page.locator(".topbar .brand-dan")).toBeHidden();
  await expect(page).toHaveTitle(/ \| NovaOr$/);
});

test("project pages stay complete without JavaScript and in reduced motion", async ({
  browser,
  page,
}, info) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: info.project.use.viewport,
  });
  const plain = await context.newPage();
  const base = process.env.TEST_BASE_URL || "http://127.0.0.1:3147";
  await plain.goto(`${base}/projets/onzman`);
  await expect(plain.locator("h1")).toBeVisible();
  expect(await hiddenTexts(plain, "h1, h2, h3, main p")).toEqual([]);
  await plain.locator('a[href="/#projets"]').first().click();
  await expect(plain.locator(".project-card")).toHaveCount(12);
  await context.close();

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/projets/onzman");
  await page.waitForLoadState("load");
  await page.waitForTimeout(800);
  expect(await hiddenTexts(page, "h1, h2, h3, main p")).toEqual([]);
  expect(await noHorizontalOverflow(page)).toBe(true);
  // Sans animation, le lien change de page directement.
  await page.locator('main a[href="/#projets"]').first().click();
  await expect(page).toHaveURL(/\/#projets$/);
  await expect(page.locator(".project-card")).toHaveCount(12);
});

// Chrome force le HTTPS sur les domaines .dev : on fait passer toutes les requêtes de la page
// pour danhabib.dev côté serveur (middleware → variantes /dan…) et on fait reconnaître
// l'hôte de test au script de marque.
test("on danhabib.dev, a project opened from the list stays signed « Dan Habib »", async ({
  page,
  baseURL,
}) => {
  const origin = new URL(baseURL!).origin;
  await page.route(
    (url) => url.origin === origin && !url.pathname.startsWith("/_next/static/"),
    async (route) => {
      const res = await route.fetch({
        headers: { ...route.request().headers(), host: "danhabib.dev" },
      });
      if (!(res.headers()["content-type"] ?? "").includes("text/html")) {
        return route.fulfill({ response: res });
      }
      const html = (await res.text()).replace(
        String.raw`danhabib\.dev$`,
        String.raw`127\.0\.0\.1$`,
      );
      await route.fulfill({ response: res, body: html });
    },
  );
  await page.goto("/");
  await expect(page).toHaveTitle(/^Dan Habib — /);
  const link = page.locator('.project-card a[href="/projets/onzman"]').first();
  await link.scrollIntoViewIfNeeded();
  await link.click();
  await expect(page).toHaveURL(/\/projets\/onzman$/);
  await expect(page.locator("h1")).toContainText("OnZman");
  await expect(page).toHaveTitle(/OnZman.* \| Dan Habib$/);
  await expect(page.locator(".topbar .brand-dan")).toBeVisible();
  await expect(page.locator(".topbar .brand-novaor")).toBeHidden();
});
