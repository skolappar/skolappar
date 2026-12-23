// /inbadda/<app>: the page a school's own page frames (server/content/embed.mjs has the code). It
// shows the app's picture and a Spela button; the app is loaded – and counted as an open – only
// when someone presses it, so a teacher's page that is merely visited costs nothing and counts
// nothing. Under it a line leads to the app's page on Skolappar. Never a search result.
import { escapeHtml as esc } from './http.mjs';
import { appPagePath } from './content/embed.mjs';

export function embedPage(app, siteUrl) {
  const page = siteUrl + appPagePath(app);
  const img = app.image_url ? (app.image_url.startsWith('/') ? siteUrl + app.image_url : app.image_url) : '';
  // values inside <script>: JSON, with "<" written so that no title can end the script
  const js = (v) => JSON.stringify(String(v ?? '')).replace(/</g, '\\u003c');
  const id = js(app.id);
  const url = js(app.url);
  return `<!doctype html><html lang="sv"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><link rel="canonical" href="${esc(page)}"><title>${esc(app.title)} – Skolappar</title>
<style>
html,body{height:100%;margin:0}body{display:flex;flex-direction:column;font-family:ui-rounded,system-ui,sans-serif;background:#fffcf5;color:#1f1f33}
#stage{position:relative;flex:1;min-height:0}
#start{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:16px;border:0;background:#fff7e8;cursor:pointer;font:inherit;color:inherit}
#start img{max-width:min(420px,80%);max-height:55%;border-radius:20px;box-shadow:0 8px 30px rgba(0,0,0,.12);object-fit:cover}
#start strong{font-size:clamp(18px,3vw,26px)}
#start span{padding:12px 28px;border-radius:999px;background:#f0613a;color:#fff;font-weight:700;font-size:18px}
#start:focus-visible span{outline:3px solid #1f1f33;outline-offset:3px}
iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#fff}
footer{flex:none;display:flex;align-items:center;gap:8px;padding:6px 12px;font-size:13px;background:#fff;border-top:1px solid #eee5d3}
footer img{width:22px;height:22px}footer a{color:#c2410c;font-weight:600;text-decoration:none}footer a:hover{text-decoration:underline}
</style></head>
<body><div id="stage"><button id="start" type="button">${img ? `<img src="${esc(img)}" alt="">` : ''}<strong>${esc(app.title)}</strong><span>Spela</span></button></div>
<footer><img src="${esc(siteUrl)}/kotten/hej.svg" alt=""><span><a href="${esc(page)}?utm_source=inbaddning" target="_blank" rel="noopener">${esc(app.title)}</a> · gratis på Skolappar</span></footer>
<script>
document.getElementById('start').addEventListener('click', function () {
  var f = document.createElement('iframe');
  f.src = ${url}; f.title = ${js(app.title)};
  f.allow = 'autoplay; fullscreen; clipboard-write';
  f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-pointer-lock');
  this.replaceWith(f);
  if (!navigator.webdriver) fetch('/api/apps/' + encodeURIComponent(${id}) + '/click', { method: 'POST' }).catch(function () {});
});
</script></body></html>`;
}
