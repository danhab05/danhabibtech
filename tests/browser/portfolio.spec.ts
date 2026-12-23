import { test, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { hiddenTexts, noHorizontalOverflow } from "./helpers";

test("contact form sends the request to /api/contact", async ({
  page,
}, info) => {
  const posted: Record<string, string>[] = [];
  await page.route("**/api/contact", async (route) => {
    posted.push(route.request().postDataJSON());
    await route.fulfill({ json: { ok: true } });
  });
  await page.goto("/");
  await page.locator("#contact").scrollIntoViewIfNeeded();
  const submit = page.getByRole("button", { name: "Envoyer ma demande" });
  await expect(submit).toBeVisible();
  await submit.click();
  expect(posted).toHaveLength(0);
  await page.locator("#firstName").fill("Camille");
  await page.locator("#email").fill("camille@example.com");
  await page.locator("#company").fill("Atelier Exemple");
  await page.locator("#needType").selectOption("Automatisation");
  await page
    .locator("#message")
    .fill(
      "Je souhaite relier notre formulaire à notre CRM et automatiser les relances.",
    );
  await mkdir("test-results/captures", { recursive: true });
  await page
    .locator("#contact")
    .screenshot({
      path: `test-results/captures/${info.project.name}-contact-filled.png`,
    });
  await submit.click();
  await expect(
    page.getByRole("heading", { name: "Message envoyé, merci Camille !" }),
  ).toBeFocused();
  await expect(page.locator(".contact-done")).toContainText("camille@example.com");
  await expect(page.locator("form.contact-form")).toBeHidden();
  expect(posted).toEqual([
    expect.objectContaining({
      firstName: "Camille",
      email: "camille@example.com",
      needType: "Automatisation",
      website: "",
    }),
  ]);
  await page
    .locator("#contact")
    .screenshot({
      path: `test-results/captures/${info.project.name}-contact-result.png`,
    });
  await page.getByRole("button", { name: "Envoyer une autre demande" }).click();
  await expect(page.locator("#firstName")).toBeVisible();
  await expect(page.locator("#firstName")).toHaveValue("");
});

test("contact form reports a failed delivery", async ({ page }) => {
  await page.route("**/api/contact", (route) =>
    route.fulfill({ status: 502, json: { error: "send" } }),
  );
  await page.goto("/");
  await page.locator("#firstName").fill("Camille");
  await page.locator("#email").fill("camille@example.com");
  await page.locator("#message").fill("Test");
  await page.getByRole("button", { name: "Envoyer ma demande" }).click();
  await expect(page.getByRole("status")).toContainText("n’a pas fonctionné");
  await expect(page.locator("#firstName")).toHaveValue("Camille");
});

test("contact API rejects invalid requests", async ({ request }) => {
  const res = await request.post("/api/contact", {
    data: { firstName: "", email: "pas-un-email", message: "" },
  });
  expect([400, 500]).toContain(res.status());
});

test("native navigation, all projects, FAQ and SEO", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator("h1")).toContainText("travail répétitif");
  await expect(page.locator(".partner-list li")).toHaveCount(4);
  await expect(page.locator(".project-card")).toHaveCount(12);
  await expect(page.locator(".project-card .mock")).toHaveCount(12);
  // Chaque projet mène à sa page (transitions de page).
  await expect(page.locator('.project-card a[href^="/projets/"]')).toHaveCount(12);
  // Ni vidéo ni canvas : les animations reposent sur le texte, le SVG et les captures.
  await expect(page.locator("video, canvas")).toHaveCount(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await mkdir("test-results/captures", { recursive: true });
  await page.screenshot({
    path: `test-results/captures/${info.project.name}-hero.png`,
  });
  await page.getByRole("link", { name: "Explorer nos projets" }).click();
  await expect(page).toHaveURL(/#projets$/);
  await page.screenshot({
    path: `test-results/captures/${info.project.name}-projects.png`,
  });
  for (const id of ["services", "methode", "faq"]) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await expect(page.locator(`#${id} h2`)).toBeVisible();
  }
  const faq = page.locator("#faq details").first();
  await faq.locator("summary").click();
  await expect(faq).toHaveAttribute("open", "");
  await expect(faq.locator("p")).toBeVisible();
  const brokenAnchors = await page
    .locator('a[href^="#"]')
    .evaluateAll((links) =>
      links
        .filter(
          (a) => !document.getElementById(a.getAttribute("href")!.slice(1)),
        )
        .map((a) => a.getAttribute("href")),
    );
  expect(brokenAnchors).toEqual([]);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://novaor.fr",
  );
  const graph = JSON.parse(
    await page.locator('script[type="application/ld+json"]').innerText(),
  )["@graph"];
  expect(
    graph.find((n: { "@type": string }) => n["@type"] === "ItemList")
      .itemListElement,
  ).toHaveLength(12);
  for (const url of [
    "/robots.txt",
    "/sitemap.xml",
    "/llms.txt",
    "/manifest.webmanifest",
    "/opengraph-image.png",
    "/icon.png",
    "/apple-icon.png",
  ]) {
    expect((await page.request.get(url)).status()).toBe(200);
  }
  expect(errors).toEqual([]);
});

test("content and contact remain reachable without JavaScript", async ({
  browser,
}, info) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: info.project.use.viewport,
  });
  const page = await context.newPage();
  await page.goto(process.env.TEST_BASE_URL || "http://127.0.0.1:3147");
  await expect(page.locator("h1")).toBeVisible();
  await page.getByRole("link", { name: "Explorer nos projets" }).click();
  await expect(page.locator(".project-card")).toHaveCount(12);
  const faq = page.locator("#faq details").first();
  await faq.locator("summary").click();
  await expect(faq.locator("p")).toBeVisible();
  await expect(
    page.locator('.contact-channel[href="mailto:danhabibpro@gmail.com"]'),
  ).toBeVisible();
  await context.close();
});

test("reduced motion and narrow viewport never hide content", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await expect(page.locator("h1")).toBeVisible();
  await page.waitForLoadState("load");
  await page.waitForTimeout(800);
  // Mouvement réduit : aucun drapeau d'animation, pas de smooth scroll, pas de scène épinglée,
  // tout le contenu est dans son état final sans avoir à défiler.
  expect(
    await page.evaluate(() => document.documentElement.dataset.motion),
  ).toBeUndefined();
  expect(
    await page.evaluate(() => document.documentElement.classList.contains("lenis")),
  ).toBe(false);
  expect(
    await page.evaluate(
      () =>
        [...document.querySelectorAll("[data-pin], [data-pin] *")].filter(
          (n) => getComputedStyle(n).position === "sticky",
        ).length,
    ),
  ).toBe(0);
  expect(
    await hiddenTexts(page, "h1, h2, h3, summary, .project-summary, .btn"),
  ).toEqual([]);
  expect(
    await page.evaluate(() =>
      [...document.querySelectorAll("[data-draw]")].every(
        (p) => Math.abs(parseFloat(getComputedStyle(p).strokeDashoffset) || 0) < 0.01,
      ),
    ),
  ).toBe(true);
  expect(
    await page.evaluate(
      () => document.getAnimations().filter((a) => a.playState === "running").length,
    ),
  ).toBe(0);
  expect(await noHorizontalOverflow(page)).toBe(true);
});
