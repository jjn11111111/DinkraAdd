#!/usr/bin/env node
/** One-shot guest trace: Magician on production ADINKRAROTA */
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const BASE = process.env.ADINKRAROTA_URL || "https://adinkrarota.3eyecrosstrain.com";
const OUT = process.env.ARTIFACT_DIR || "/opt/cursor/artifacts/adinkrarota-guest";

await mkdir(OUT, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });

const snap = async (name) => {
  const path = `${OUT}/${name}.png`;
  await page.screenshot({ path, fullPage: name.includes("guidebook-detail") });
  console.log("OK", path);
};

try {
  await page.goto(`${BASE}/gallery`, { waitUntil: "networkidle", timeout: 60000 });
  await snap("01-gallery");

  const search = page.getByPlaceholder(/search cards/i);
  if (await search.count()) {
    await search.fill("Magician");
    await page.waitForTimeout(800);
    await snap("02-gallery-search-magician");
  }

  const magicianThumb = page.getByRole("button", { name: /magician/i }).first();
  if (await magicianThumb.count()) {
    await magicianThumb.click();
  } else {
    await page.getByText("The Magician", { exact: true }).first().click();
  }
  await page.waitForTimeout(1200);
  await snap("03-immersive-magician");

  await page.keyboard.press("Escape");
  await page.waitForTimeout(500);

  await page.goto(`${BASE}/guidebook`, { waitUntil: "networkidle" });
  await snap("04-guidebook-index");

  await page.getByText("Major Arcana", { exact: false }).first().click();
  await page.waitForTimeout(400);
  await page.getByRole("button", { name: /The Magician/i }).click();
  await page.waitForTimeout(800);
  await snap("05-guidebook-magician-detail");

  await page.goto(`${BASE}/reading`, { waitUntil: "networkidle" });
  await snap("06-reading-guest");

  await page.goto(`${BASE}/spin-cycle`, { waitUntil: "networkidle" });
  await snap("07-spin-cycle-guest");

  await page.goto(`${BASE}/portal`, { waitUntil: "networkidle" });
  await snap("08-portal-guest");

  const title = await page.title();
  console.log("TITLE", title);
} catch (e) {
  console.error("FAIL", e);
  await snap("error-state");
  process.exitCode = 1;
} finally {
  await browser.close();
}