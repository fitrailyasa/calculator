const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { loadProjectEnv } = require("./env");
const { offlineNote, pwaHead, withPwa, writePwa } = require("./pwa");

const dist = path.join(__dirname, "..", "dist");
const project = loadProjectEnv(path.join(__dirname, ".."));
const site = project.SITE_URL;
const iconVersion = crypto
  .createHash("sha256")
  .update(fs.readFileSync(path.join(__dirname, "..", "assets", "favicon", "favicon.ico")))
  .update(fs.readFileSync(path.join(__dirname, "..", "assets", "favicon", "apple-touch-icon.png")))
  .digest("hex")
  .slice(0, 10);
const iconHref = (file) => `/${file}?v=${iconVersion}`;
const indexPath = path.join(dist, "index.html");

const themeJs = `(function(){var theme="dark";try{theme=localStorage.getItem(${JSON.stringify(project.THEME_STORAGE_KEY)})==="light"?"light":"dark";}catch(e){}var color=theme==="light"?"#f2f2f7":"#000000";var paint=function(){document.documentElement.style.background=color;if(document.body)document.body.style.background=color;var meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.setAttribute("content",color);};paint();document.addEventListener("DOMContentLoaded",paint);})();\n`;
const paint = `<style>html,body,#root{background:#ffffff}</style>
<script src="/theme.js"></script>
`;

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeXml(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function addSocialMeta(html) {
  if (html.includes('property="og:title"')) return html;
  const title = (html.match(/<title>([\s\S]*?)<\/title>/) || ["", ""])[1].trim();
  const description = (html.match(/name="description"[\s\S]*?content="([^"]*)"/) || ["", ""])[1];
  const canonical = (html.match(/rel="canonical"[\s\S]*?href="([^"]+)"/) || ["", `${site}/`])[1];
  const block = `<meta property="og:type" content="article">
<meta property="og:locale" content="en_US">
<meta property="og:site_name" content="${escapeHtml(project.APP_NAME)}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${canonical}">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="${iconHref("favicon.ico")}" sizes="any">
<link rel="apple-touch-icon" href="${iconHref("apple-touch-icon.png")}" sizes="180x180">
<meta name="referrer" content="strict-origin-when-cross-origin">
`;
  return html.replace("</head>", `${block}</head>`);
}

function writeSharedFiles() {
  const updated = new Date().toISOString().slice(0, 10);
  const urls = ["", "privacy-policy.html", "terms-and-conditions.html"];
  fs.writeFileSync(
    path.join(dist, "404.html"),
    `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Page not found — ${escapeHtml(project.APP_NAME)}</title>
<meta name="robots" content="noindex, nofollow">
<meta name="description" content="This page does not exist.">
<style>html,body{margin:0;background:#fff;color:#1c1c1e;font:17px/1.5 system-ui,sans-serif}main{max-width:36rem;margin:0 auto;padding:3rem 1.25rem}a{color:#0b57d0}</style>
</head>
<body>
<main>
<h1>Page not found</h1>
<p>This page does not exist.</p>
<p><a href="/">${escapeHtml(project.APP_NAME)}</a></p>
</main>
</body>
</html>
`,
  );
  fs.writeFileSync(
    path.join(dist, "robots.txt"),
    `User-agent: *\nAllow: /\nDisallow: /404.html\nDisallow: /500.html\nDisallow: /offline.html\n\nSitemap: ${site}/sitemap.xml\n`,
  );
  const body = urls
    .map((file) => {
      const loc = file ? `${site}/${file}` : `${site}/`;
      const priority = file ? "0.4" : "1.0";
      const freq = file ? "yearly" : "monthly";
      return `  <url>\n    <loc>${escapeXml(loc)}</loc>\n    <lastmod>${updated}</lastmod>\n    <changefreq>${freq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
    })
    .join("\n");
  fs.writeFileSync(
    path.join(dist, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`,
  );
}

function buildPage(source, page) {
  const description = escapeHtml(page.description);
  const title = escapeHtml(page.title);
  const image = `${site}/icon.png`;
  const schema = page.schema
    ? `<script type="application/ld+json">${JSON.stringify(page.schema)}</script>`
    : "";
  const canonical = page.canonical
    ? `<link rel="canonical" href="${page.canonical}">\n<meta property="og:url" content="${page.canonical}">\n`
    : "";
  const head = `${paint}
<meta name="description" content="${description}">
<meta name="robots" content="${page.robots}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="theme-color" content="${page.theme}">
<meta name="application-name" content="${escapeHtml(project.APP_NAME)}">
<meta name="author" content="${escapeHtml(project.APP_AUTHOR)}">
<link rel="icon" href="${iconHref("favicon.ico")}" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="${iconHref("favicon-32x32.png")}">
<link rel="icon" type="image/png" sizes="16x16" href="${iconHref("favicon-16x16.png")}">
<link rel="apple-touch-icon" href="${iconHref("apple-touch-icon.png")}" sizes="180x180">
<link rel="sitemap" type="application/xml" title="Sitemap" href="${site}/sitemap.xml">
${pwaHead(project)}
${canonical}<meta property="og:type" content="website">
<meta property="og:locale" content="en_US">
<meta property="og:site_name" content="${escapeHtml(project.APP_NAME)}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${image}">
<meta property="og:image:width" content="1024">
<meta property="og:image:height" content="1024">
<meta property="og:image:alt" content="${escapeHtml(project.APP_NAME)} icon">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${image}">
${schema}`;

  return source
    .replace(/<html lang="[^"]*">/, '<html lang="en">')
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
    .replace(/<meta name="description"[^>]*>/g, "")
    .replace(/<style>html,body,#root\{background:#ffffff\}<\/style>\s*(?:<script src="\/theme\.js"><\/script>\s*)?/g, "")
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/g, "")
    .replace("</head>", `${head}</head>`)
    .replace(
      /<noscript>[\s\S]*?<\/noscript>/,
      `<noscript><h1>${escapeHtml(page.heading)}</h1><p>${description}</p></noscript>`,
    );
}

const source = fs.readFileSync(indexPath, "utf8");
const calculatorDescription =
  "Free online calculator for addition, subtraction, multiplication, division, percent, and decimals. Use it in the browser on a phone, tablet, or computer, with no install.";

const home = buildPage(source, {
  title: "Free Online Calculator — Add, Subtract, Multiply, Divide",
  description: calculatorDescription,
  robots: "index, follow, max-image-preview:large",
  canonical: `${site}/`,
  theme: "#000000",
  heading: "Free online calculator",
  schema: {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: project.APP_NAME,
    url: `${site}/`,
    description: calculatorDescription,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Web",
    inLanguage: "en",
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "IDR",
    },
    publisher: {
      "@type": "Organization",
      name: project.APP_PUBLISHER,
      url: "https://elmukoding.com",
    },
  },
});

fs.writeFileSync(indexPath, home);
fs.writeFileSync(path.join(dist, "theme.js"), themeJs);
fs.rmSync(path.join(dist, "test"), { recursive: true, force: true });
fs.copyFileSync(path.join(__dirname, "..", "assets", "icon.png"), path.join(dist, "icon.png"));
for (const file of [
  "favicon.ico",
  "favicon-16x16.png",
  "favicon-32x32.png",
  "apple-touch-icon.png",
  "android-chrome-192x192.png",
  "android-chrome-512x512.png",
]) {
  fs.copyFileSync(path.join(__dirname, "..", "assets", "favicon", file), path.join(dist, file));
}
const legalTokens = {
  "{{APP_NAME}}": project.APP_NAME,
  "{{APP_PUBLISHER}}": project.APP_PUBLISHER,
  "{{APP_AUTHOR}}": project.APP_AUTHOR,
  "{{APP_VERSION}}": project.APP_VERSION,
  "{{CONTACT_EMAIL}}": project.CONTACT_EMAIL,
  "{{SITE_URL}}": project.SITE_URL,
};
for (const file of ["privacy-policy.html", "terms-and-conditions.html"]) {
  const template = fs.readFileSync(path.join(__dirname, "..", "legal", file), "utf8");
  const page = withPwa(
    addSocialMeta(
      Object.entries(legalTokens).reduce(
        (html, [token, value]) => html.replaceAll(token, escapeHtml(value)),
        template,
      ),
    )
      .replaceAll("{{OFFLINE_NOTE}}", offlineNote(project, escapeHtml, "li"))
      .replaceAll('href="/favicon.ico"', `href="${iconHref("favicon.ico")}"`),
    project,
  );
  fs.writeFileSync(path.join(dist, file), page);
}
writeSharedFiles();
writePwa(dist, project, {
  escapeHtml,
  startPath: "/",
  backgroundColor: "#000000",
  themeColor: "#000000",
  precache: [
    "/theme.js",
    iconHref("favicon.ico"),
    iconHref("favicon-16x16.png"),
    iconHref("favicon-32x32.png"),
    iconHref("apple-touch-icon.png"),
    iconHref("android-chrome-192x192.png"),
    iconHref("android-chrome-512x512.png"),
  ],
  icons: [
    { src: iconHref("android-chrome-192x192.png"), sizes: "192x192", type: "image/png" },
    { src: iconHref("android-chrome-512x512.png"), sizes: "512x512", type: "image/png" },
    { src: iconHref("apple-touch-icon.png"), sizes: "180x180", type: "image/png" },
  ],
});
