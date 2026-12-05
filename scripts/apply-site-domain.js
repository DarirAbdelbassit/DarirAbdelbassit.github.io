/**
 * Reads assets/js/site.config.js and writes that domain into the files
 * crawlers read as plain text: CNAME, robots.txt, sitemap.xml, and SEO tags.
 *
 * Usage: node scripts/apply-site-domain.js
 */
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const configPath = path.join(root, "assets", "js", "site.config.js");
const configSrc = fs.readFileSync(configPath, "utf8");

function readField(name) {
  const match = configSrc.match(new RegExp(name + ':\\s*"([^"]+)"'));
  if (!match) {
    console.error("Missing " + name + " in assets/js/site.config.js");
    process.exit(1);
  }
  return match[1].trim();
}

const domain = readField("domain")
  .replace(/^https?:\/\//i, "")
  .replace(/\/+$/, "");
const imagePath = readField("image").startsWith("/")
  ? readField("image")
  : "/" + readField("image");
const origin = "https://" + domain;
const today = new Date().toISOString().slice(0, 10);

fs.writeFileSync(path.join(root, "CNAME"), domain + "\n");

fs.writeFileSync(
  path.join(root, "robots.txt"),
  "User-agent: *\nAllow: /\n\nSitemap: " + origin + "/sitemap.xml\n"
);

function urlBlock(locPath, priority) {
  const loc = origin + locPath;
  return [
    "  <url>",
    "    <loc>" + loc + "</loc>",
    "    <lastmod>" + today + "</lastmod>",
    "    <changefreq>monthly</changefreq>",
    "    <priority>" + priority + "</priority>",
    '    <xhtml:link rel="alternate" hreflang="en" href="' + origin + '/en/"/>',
    '    <xhtml:link rel="alternate" hreflang="fr" href="' + origin + '/fr/"/>',
    '    <xhtml:link rel="alternate" hreflang="x-default" href="' + origin + '/"/>',
    "  </url>",
  ].join("\n");
}

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
  '        xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  urlBlock("/", "1.0"),
  urlBlock("/en/", "0.9"),
  urlBlock("/fr/", "0.9"),
  "</urlset>",
  "",
].join("\n");

fs.writeFileSync(path.join(root, "sitemap.xml"), sitemap);

function rewriteTagUrl(tag, url) {
  let next = tag;
  if (/\shref="/i.test(next)) {
    next = next.replace(/\shref="[^"]*"/i, ' href="' + url + '"');
  }
  if (/\scontent="/i.test(next)) {
    next = next.replace(/\scontent="[^"]*"/i, ' content="' + url + '"');
  }
  return next;
}

function rewriteHtml(file, canonicalPath) {
  let html = fs.readFileSync(file, "utf8");
  const canonicalUrl = origin + canonicalPath;
  const imageUrl = origin + imagePath;

  html = html.replace(/<(?:link|meta)\b[^>]*>/gi, function (tag) {
    if (/\sdata-seo="image"/i.test(tag)) {
      return rewriteTagUrl(tag, imageUrl);
    }
    const pathMatch = tag.match(/\sdata-seo-path="([^"]+)"/i);
    if (pathMatch) {
      return rewriteTagUrl(tag, origin + pathMatch[1]);
    }
    if (/\srel="canonical"/i.test(tag) || /\sproperty="og:url"/i.test(tag) || /\sproperty="twitter:url"/i.test(tag)) {
      return rewriteTagUrl(tag, canonicalUrl);
    }
    return tag;
  });

  html = html.replace(
    /(<script\b[^>]*type="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/gi,
    function (_all, open, body, close) {
      const rewritten = body.replace(/https:\/\/darirabdelbassit\.[^/"'\s]+/gi, origin);
      return open + rewritten + close;
    }
  );

  fs.writeFileSync(file, html);
}

rewriteHtml(path.join(root, "index.html"), "/en/");
rewriteHtml(path.join(root, "en", "index.html"), "/en/");
rewriteHtml(path.join(root, "fr", "index.html"), "/fr/");

console.log("SEO domain set to " + origin);
