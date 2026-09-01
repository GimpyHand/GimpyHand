#!/usr/bin/env bun
/**
 * Sync profile README assets from active Omarchy theme + GitHub bio.
 * Usage: bun scripts/sync-profile.ts
 */

import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { $ } from "bun";

const THEME_FILE =
  process.env.OMARCHY_THEME_COLORS ??
  join(homedir(), ".local/state/omarchy/current/theme/colors.toml");

const BIO =
  "Contract full-stack developer · internal tools, automation & integrations · TypeScript/SvelteKit/Bun · Omarchy plugins · ERP & Salesforce";

type Theme = {
  background: string;
  foreground: string;
  accent: string;
  link: string;
  button: string;
  purple: string;
  border: string;
  muted: string;
};

function parseTheme(path: string): Theme {
  const text = readFileSync(path, "utf8");
  const get = (key: string) => {
    const m = text.match(new RegExp(`^${key}\\s*=\\s*"([^"]+)"`, "m"));
    if (!m) throw new Error(`missing ${key} in ${path}`);
    return m[1];
  };
  return {
    background: get("background"),
    foreground: get("foreground"),
    accent: get("accent"),
    link: get("color3"),
    button: get("color4"),
    purple: get("color5"),
    border: get("color8"),
    muted: get("color7"),
  };
}

function btn(label: string, fill: string, t: Theme) {
  const w = label.length * 9 + 40;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="34" viewBox="0 0 ${w} 34" role="img" aria-label="${label}">
  <rect width="${w}" height="34" rx="10" fill="${fill}"/>
  <text x="${w / 2}" y="22" text-anchor="middle" font-family="ui-monospace, monospace" font-size="11" font-weight="700" letter-spacing="1" fill="${t.background}">${label}</text>
</svg>
`;
}

function writeAssets(t: Theme) {
  const root = join(import.meta.dir, "..");
  const assets = join(root, "assets");

  writeFileSync(
    join(assets, "header.svg"),
    `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="220" viewBox="0 0 720 220" role="img" aria-label="Alex Jessup">
  <defs>
    <linearGradient id="title" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${t.link}"/>
      <stop offset="45%" stop-color="${t.button}"/>
      <stop offset="100%" stop-color="${t.purple}"/>
    </linearGradient>
    <linearGradient id="glow" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${t.accent}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="720" height="220" rx="16" fill="${t.background}"/>
  <rect x="1" y="1" width="718" height="218" rx="15" fill="none" stroke="${t.border}" stroke-width="1"/>
  <rect x="48" y="168" width="624" height="2" fill="url(#glow)"/>
  <text x="360" y="92" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="42" font-weight="700" letter-spacing="6" fill="url(#title)">ALEX JESSUP</text>
  <text x="360" y="128" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="13" letter-spacing="3" fill="${t.muted}">CONTRACT FULL-STACK · INTERNAL TOOLS · AUTOMATION · INTEGRATIONS</text>
  <text x="360" y="188" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="12" letter-spacing="2" fill="${t.accent}">TYPESCRIPT · SVELTEKIT · BUN · OMARCHY PLUGINS · ERP · SALESFORCE</text>
</svg>
`,
  );

  writeFileSync(join(assets, "btn-bralyx.svg"), btn("BRALYX", t.button, t));
  writeFileSync(join(assets, "btn-github.svg"), btn("GITHUB", t.button, t));
  writeFileSync(join(assets, "btn-org.svg"), btn("ORG", t.button, t));
  writeFileSync(join(assets, "btn-events.svg"), btn("EVENTS", t.button, t));
  writeFileSync(join(assets, "btn-contact.svg"), btn("CONTACT", t.accent, t));

  const panel = (
    name: string,
    label: string,
    labelColor: string,
    rows: [string, string][],
    footer?: string,
    height = 148,
  ) => {
    const rowYs = rows.map((_, i) => 68 + i * 36);
    const texts = rows
      .map(
        ([left, right], i) =>
          `<text x="24" y="${rowYs[i]}" font-family="ui-monospace, monospace" font-size="14" font-weight="700" fill="${t.link}">${left}</text>
  <text x="248" y="${rowYs[i]}" font-family="ui-monospace, monospace" font-size="12" fill="${t.muted}">${right}</text>`,
      )
      .join("\n  ");
    const footerY = rowYs[rows.length - 1] + 32;
    const footerText = footer
      ? `<text x="24" y="${footerY}" font-family="ui-monospace, monospace" font-size="11" fill="${t.border}">${footer}</text>`
      : "";
    return `<svg xmlns="http://www.w3.org/2000/svg" width="680" height="${height}" viewBox="0 0 680 ${height}" role="img" aria-label="${name}">
  <rect width="680" height="${height}" rx="14" fill="${t.background}"/>
  <rect x="1" y="1" width="678" height="${height - 2}" rx="13" fill="none" stroke="${t.border}" stroke-width="1"/>
  <text x="24" y="32" font-family="ui-monospace, monospace" font-size="11" font-weight="700" letter-spacing="2" fill="${labelColor}">${label}</text>
  ${texts}
  ${footerText}
</svg>
`;
  };

  writeFileSync(
    join(assets, "panel-shipped.svg"),
    panel("Shipped client work", "SHIPPED", t.accent, [
      ["jessupsjerky.ca", "tanstack · square · ucp agent checkout"],
      ["donpedroguitars.com", "sveltekit · clerk · sqlite · hostinger"],
      ["bralyx.ca", "studio site + winnipeg events catalog"],
    ], "private repos under bralyx-digital · family-owned studio", 188),
  );

  writeFileSync(
    join(assets, "panel-oss.svg"),
    panel("Open source", "OPEN SOURCE", t.accent, [
      ["simple-totp", "offline usb totp · rust"],
      ["port-killer", "kill dev servers · omarchy bar · rust"],
      ["dynamics-gp parser", "ap/ar pdf exports · python"],
    ]),
  );

  writeFileSync(
    join(assets, "panel-now.svg"),
    panel(
      "Currently building",
      "NOW",
      t.purple,
      [
        ["omarchy plugins", "t3 command center · reminders · teams"],
        ["erp rewrite", "aerospace ops · salesforce automation"],
      ],
      "private work available on request",
      132,
    ),
  );

  console.log(`theme synced from ${THEME_FILE}`);
  console.log(`assets written: ${readdirSync(assets).length} files`);
}

async function syncBio() {
  const result = await $`gh api -X PATCH user -f bio=${BIO} --jq .bio`.quiet().nothrow();
  if (result.exitCode !== 0) {
    console.error("bio sync failed — gh needs user scope:");
    console.error("  gh auth refresh -h github.com -s user");
    console.error(`  then: gh api -X PATCH user -f bio='${BIO}'`);
    return false;
  }
  console.log(`bio synced: ${result.stdout.toString().trim()}`);
  return true;
}

const theme = parseTheme(THEME_FILE);
writeAssets(theme);
await syncBio();
