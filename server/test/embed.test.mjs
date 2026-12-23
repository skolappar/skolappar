// An app on a school's own page: the code a teacher copies and /inbadda/<app> (2026-12-23).
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { embedCode, embedPath } from '../content/embed.mjs';
import { embedPage } from '../embed-page.mjs';

const app = { id: 'a1', slug: 'plusspelet', title: 'Plus & "minus"', url: 'https://plus.example/', image_url: '/images/x.png' };

describe('embedding an app', () => {
  test('the code frames /inbadda/<slug> and links the app page and the catalogue outside the frame', () => {
    const code = embedCode(app, 'https://www.skolappar.org/');
    assert.equal(embedPath(app), '/inbadda/plusspelet');
    assert.match(code, /^<iframe src="https:\/\/www\.skolappar\.org\/inbadda\/plusspelet" title="Plus &amp; &quot;minus&quot; – Skolappar"/);
    assert.match(code, /loading="lazy"/);
    assert.match(code, /<\/iframe>\n<p><a href="https:\/\/www\.skolappar\.org\/app\/plusspelet">Plus &amp; &quot;minus&quot;<\/a> – gratis skolapp från <a href="https:\/\/www\.skolappar\.org\/">Skolappar<\/a><\/p>$/);
  });

  test('the page loads the app only on Spela, and no title can end its script', () => {
    const html = embedPage({ ...app, title: '</script><script>alert(1)</script>' }, 'https://www.skolappar.org');
    assert.match(html, /<meta name="robots" content="noindex">/);
    assert.doesNotMatch(html, /<iframe/, 'no frame before the press');
    assert.equal(html.split('</script>').length, 2, 'one script, ended once');
    assert.match(html, /<button id="start" type="button"><img src="https:\/\/www\.skolappar\.org\/images\/x\.png" alt="">/);
    assert.match(html, /navigator\.webdriver/);
  });
});
