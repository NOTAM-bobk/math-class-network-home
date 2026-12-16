// Builds the two generated files in the repo root:
//   embed.html  the paste-ready Google Sites embed fragment
//   index.html  a standalone page that shows the same fragment
//
// Run: npm run build
// Check the committed files and the size limit: npm run check

import { transform } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "src");

/** Google Sites rejects embed code above 10,000 characters; stay below it. */
export const MAX_EMBED_CHARS = 9500;

const read = (name) => fs.readFileSync(path.join(SRC, name), "utf8").trim();

async function minify(code, loader) {
  const result = await transform(code, {
    loader,
    minify: true,
    target: loader === "js" ? "es2018" : undefined,
    legalComments: "none",
  });
  return result.code.trim();
}

// Break the minified CSS after each top-level rule so the generated files stay
// easy to read and to move through tools that clip very long lines. Strings are
// skipped, so content: "{}" is left alone.
function formatCss(css) {
  let out = "";
  let depth = 0;
  let quote = "";
  for (let i = 0; i < css.length; i++) {
    const ch = css[i];
    out += ch;
    if (quote) {
      if (ch === "\\") out += css[++i];
      else if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === "{") {
      depth += 1;
    } else if (ch === "}") {
      depth += 1;
    } else if (ch === "}") {
      depth -= 1;
      if (depth === 0) out += "\n";
    }
  }
  return out.trim();
}

// Put each tag on its own line. Whitespace between these tags is ignored by
// the flex and grid layout, and the browser treats it the same when embedded.
function formatMarkup(html) {
  return html.replace(/\n\s*/g, "").replace(/></g, ">\n<");
}

function pageTitle() {
  return "Math Class Network | Unblocked Games, Movies, Chat and AI";
}

function pageDescription() {
  return "Math Class Network is a free browser hub for school breaks: 1,500+ unblocked games, unblocked movies, chat and AI. No download or account.";
}

const FAVICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%2318181b'/%3E%3Ctext x='32' y='43' font-family='monospace' font-size='28' font-weight='700' text-anchor='middle' fill='%23fcd34d'%3E%7B%7D%3C/text%3E%3C/svg%3E";

export async function build() {
  const [css, js, markup] = await Promise.all([
    minify(read("embed.css"), "css").then(formatCss),
    minify(read("embed.js"), "js"),
    Promise.resolve(formatMarkup(read("embed.html"))),
  ]);

  const embed = [`<style>${css}</style>`, markup, `<script>${js}</script>`, ""].join("\n");

  const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${pageTitle()}</title>
<meta name="description" content="${pageDescription()}">
<meta name="theme-color" content="#09090b">
<link rel="icon" href="${FAVICON}">
</head>
<body>
${embed}</body>
</html>
`;

  return {
    embed,
    page,
    sizes: { embed: embed.length, css: css.length, js: js.length, markup: markup.length },
  };
}

async function main() {
  const check = process.argv.includes("--check");
  const { embed, page, sizes } = await build();
  const output = new Map([
    ["embed.html", embed],
    ["index.html", page],
  ]);

  if (embed.length > MAX_EMBED_CHARS) {
    throw new Error(
      `embed.html is ${embed.length} characters; the Google Sites limit is ${MAX_EMBED_CHARS}.`
    );
  }

  if (check) {
    const stale = [];
    for (const [name, contents] of output) {
      const file = path.join(ROOT, name);
      const current = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
      if (current !== contents) stale.push(name);
    }
    if (stale.length) {
      console.error(`Generated files are out of date: ${stale.join(", ")}. Run npm run build.`);
      process.exit(1);
    }
    console.log(`Generated files are current. embed.html is ${sizes.embed}/${MAX_EMBED_CHARS} characters.`);
    return;
  }

  for (const [name, contents] of output) fs.writeFileSync(path.join(ROOT, name), contents);
  console.log(`Wrote embed.html and index.html.`);
  console.log(
    `  embed.html ${sizes.embed}/${MAX_EMBED_CHARS} characters (css ${sizes.css}, markup ${sizes.markup}, js ${sizes.js})`
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
