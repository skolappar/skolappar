// Embedding an app on a school's own page: the code a teacher copies (the app page shows it) and
// the address it frames, /inbadda/<app> (server/app.mjs). The links under the frame lead to the
// app's page and to the catalogue – links on the teacher's own page, which search engines count;
// a link inside a frame they do not.

export const EMBED_HEIGHT = 600;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const embedPath = (app) => `/inbadda/${app.slug || app.id}`;
export const appPagePath = (app) => `/app/${app.slug || app.id}`;

/** The HTML a teacher pastes into their page: the frame and a line of links under it. */
export function embedCode(app, siteUrl) {
  const base = String(siteUrl || '').replace(/\/+$/, '');
  return `<iframe src="${esc(base + embedPath(app))}" title="${esc(app.title)} – Skolappar" width="100%" height="${EMBED_HEIGHT}" ` +
    `style="border:0;border-radius:16px;max-width:960px" allow="autoplay; fullscreen; clipboard-write" loading="lazy"></iframe>\n` +
    `<p><a href="${esc(base + appPagePath(app))}">${esc(app.title)}</a> – gratis skolapp från <a href="${esc(base + '/')}">Skolappar</a></p>`;
}
