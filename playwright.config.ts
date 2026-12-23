import { defineConfig } from "@playwright/test";

const baseURL = process.env.TEST_BASE_URL || "http://127.0.0.1:3147";

export default defineConfig({
  testDir: "./tests/browser",
  timeout: 45_000,
  // Sans --hostname : avec « -H 127.0.0.1 », la réécriture danhabib.dev → /dan du middleware part en redirection.
  webServer: process.env.TEST_BASE_URL
    ? undefined
    : {
        command: "npx next start -p 3147",
        url: baseURL,
        reuseExistingServer: true,
        timeout: 60_000,
      },
  use: {
    baseURL,
    launchOptions: {
      executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome",
      args: ["--no-sandbox"],
    },
  },
  projects: [
    // Ordinateur : pointeur fin, survol → smooth scroll, curseur, boutons magnétiques.
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    // Téléphone : écran tactile → défilement natif, pas de curseur.
    {
      name: "mobile",
      use: {
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
        userAgent:
          "Mozilla/5.0 (Linux; Android 15; SM-F966B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
      },
    },
  ],
});
