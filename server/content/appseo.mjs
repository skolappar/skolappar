// What an app's page says to search engines: a title with what parents search for (subject, grade,
// "gratis"), a description that ends in the facts every app shares, and a short "Om appen" text
// built from the app's own data. The server's prerendered page and the page in the browser
// (src/pages/AppDetail.tsx) both use this file, so they say the same.

const TYPE = { spel: 'spel', ova: 'övning', verktyg: 'verktyg' };
const ARTICLE = { spel: 'ett', övning: 'en', verktyg: 'ett' };
const SUBJECT = { matte: 'matte', sprak: 'språk', stem: 'NO och teknik', samhalle: 'SO', kreativt: 'skapande' };
// the grades of each age group (0 = förskoleklass), as the pages per subject and grade name them (server/landing.mjs)
const AGE = { fs: [0, 0], 'fk-2': [0, 2], '3-6': [3, 6], '7-9': [7, 9] };
const ageName = ([lo, hi]) => (hi === 0 ? 'förskoleklass' : lo === 0 ? `förskoleklass–åk ${hi}` : `åk ${lo}–${hi}`);
const DEVICE = { 'all-devices': 'iPad, Chromebook, dator och mobil', tablet: 'iPad och andra plattor', desktop: 'dator', mobile: 'mobil' };

/** A title is kept to about this many characters before " | Skolappar" (Google shows some 60). */
export const TITLE_MAX = 62;

const cats = (app, type) => (app.categories || []).filter((c) => c.type === type);
const first = (app, type) => cats(app, type)[0] || null;

/** The words the title and the text are made of; null where the app has no such category. */
export function appWords(app) {
  const type = first(app, 'app_type');
  const subjects = cats(app, 'subject');
  const ages = cats(app, 'age').map((c) => c.slug).filter((s) => AGE[s]);
  const span = ages.length ? [Math.min(...ages.map((s) => AGE[s][0])), Math.max(...ages.map((s) => AGE[s][1]))] : null;
  const device = first(app, 'device');
  const subjectWords = subjects.map((c) => SUBJECT[c.slug] || c.name.toLowerCase());
  const typeWord = type ? TYPE[type.slug] || type.name.toLowerCase() : null;
  return {
    type: typeWord,
    article: ARTICLE[typeWord] || 'en',
    // one subject goes into the title; an app of several says them in its text only
    subject: subjectWords.length === 1 ? subjectWords[0] : null,
    subjects: subjectWords,
    subjectSlug: subjects[0]?.slug || null,
    age: span ? ageName(span) : null,
    ageSlug: ages[0] || null,
    forAdults: cats(app, 'age').some((c) => c.slug === 'larare'),
    device: device ? DEVICE[device.slug] || null : null,
  };
}

/**
 * The title: "Geogeniet – gratis spel i matte för förskoleklass–åk 2", shorter when that does not
 * fit, the app's own title alone when it already says enough (a subtitle of its own, or too long).
 */
export function appSeoTitle(app) {
  const t = String(app.title || '').trim();
  const w = appWords(app);
  if (!t || !w.type || / – |: /.test(t)) return t;
  const tries = [
    w.subject && w.age && `${t} – gratis ${w.type} i ${w.subject} för ${w.age}`,
    w.subject && `${t} – gratis ${w.type} i ${w.subject}`,
    w.age && `${t} – gratis ${w.type} för ${w.age}`,
    `${t} – gratis ${w.type}`,
  ].filter(Boolean);
  return tries.find((x) => x.length <= TITLE_MAX) || t;
}

/** The meta description: the app's own words, then what every app here is, within 160 characters. */
export function appSeoDescription(app) {
  const own = String(app.description || app.long_description || '').replace(/\s+/g, ' ').trim();
  const w = appWords(app);
  const tail = `Gratis${w.age ? ` för ${w.age}` : ''}, utan inloggning och utan reklam.`;
  if (!own) return tail;
  const withTail = `${own.replace(/[.!?]?$/, (m) => m || '.')} ${tail}`;
  if (withTail.length <= 160) return withTail;
  return own.length <= 160 ? own : `${own.slice(0, 157).replace(/\s+\S*$/, '')}…`;
}

const lc = (s) => String(s).toLocaleLowerCase('sv');
// "Kulturmöten och statsbildning i Norden" -> "kulturmöten och statsbildning i Norden"
const lcFirst = (s) => { const t = String(s); return t.charAt(0).toLocaleLowerCase('sv') + t.slice(1); };
const and = (xs) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} och ${xs[xs.length - 1]}` : xs[0] || '');
const slugify = (s) => lc(s).replace(/[åä]/g, 'a').replace(/ö/g, 'o').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** The curriculum page ("Vad ska man kunna i … i åk N?") for the app's first point: the stage's last grade. */
export function appLaroplanPath(app) {
  const p = (app.curriculum || [])[0];
  if (!p?.subject_name || !p?.stage) return null;
  const grade = /(\d)\s*$/.exec(String(p.stage))?.[1];
  return grade ? { path: `/vad-ska-man-kunna/${slugify(p.subject_name)}/ak-${grade}`, subject: lc(p.subject_name), grade } : null;
}

/** The page for the app's subject and grade (/appar/matte/fk-2), as in server/landing.mjs. */
export function appLandingPath(app) {
  const w = appWords(app);
  if (!w.subjectSlug) return null;
  return w.ageSlug ? `/appar/${w.subjectSlug}/${w.ageSlug}` : `/appar/${w.subjectSlug}`;
}

/**
 * "Om appen": a few sentences from the app's data – what it is, for whom, what it trains in the
 * curriculum, where it runs and what it does not do. Paragraphs of plain text.
 */
export function appAbout(app) {
  const w = appWords(app);
  const t = String(app.title || '').split(' – ')[0];
  const out = [];
  const what = [w.type ? `${w.article} gratis ${w.type}` : 'en gratis app', w.subjects.length && `i ${w.subjects.some((x) => x.includes(' och ')) ? w.subjects.join(' samt ') : and(w.subjects)}`, w.forAdults && !w.age ? 'för lärare och vuxna' : w.age && `för ${w.age}`]
    .filter(Boolean).join(' ');
  out.push(`${t} är ${what}. Appen körs direkt i webbläsaren${w.device ? ` – på ${w.device}` : ''} – utan nedladdning, utan inloggning och utan reklam, och inget om barnet sparas.`);
  const points = (app.curriculum || []).slice(0, 3);
  if (points.length) {
    const areas = [...new Set(points.map((p) => `${lcFirst(p.area)} (${lc(p.subject_name)}, åk ${String(p.stage).replace('-', '–')})`))];
    out.push(`Den tränar ${and(areas)} ur läroplanen Lgr22.`);
  }
  if (app.creator_name || app.profile?.display_name) out.push(`Appen är byggd av ${app.creator_name || app.profile.display_name} och granskad innan den kom in i katalogen.`);
  return out;
}
