// After `next build`: the two pages GitHub Pages needs that Next cannot prerender for a static site.
// - out/index.html: the bare address (/) sends the visitor to their language.
// - out/404.html: any missing address goes to its language's 404 page, or gains a language: /about → /fr/about/.
import { writeFileSync } from "node:fs";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const locales = ["en", "fr", "ar", "es", "it", "de", "pt", "ru", "zh", "ja"]; // as lib/i18n/config.ts

const script = (body) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>MoukhlijMatExtract</title>
<script>
(function () {
  var base = ${JSON.stringify(base)}, locales = ${JSON.stringify(locales)};
  function preferred() {
    var m = document.cookie.match(/(?:^|; )mme-lang=([^;]+)/);
    if (m && locales.indexOf(m[1]) >= 0) return m[1];
    var langs = navigator.languages || [navigator.language || ""];
    for (var i = 0; i < langs.length; i++) {
      var b = String(langs[i]).toLowerCase().split("-")[0];
      if (locales.indexOf(b) >= 0) return b;
    }
    return "en";
  }
  var path = location.pathname.slice(base.length) || "/";
${body}
})();
</script></head>
<body><p><a href="${base}/en/">MoukhlijMatExtract</a></p></body></html>
`;

writeFileSync("out/index.html", script(`  location.replace(base + "/" + preferred() + "/" + location.search + location.hash);`));
writeFileSync(
  "out/404.html",
  script(`  var first = path.split("/")[1];
  if (locales.indexOf(first) >= 0) location.replace(base + "/" + first + "/404/");
  else location.replace(base + "/" + preferred() + (path === "/" ? "/" : path) + location.search + location.hash);`),
);
console.log("wrote out/index.html and out/404.html (base path: " + (base || "none") + ")");
