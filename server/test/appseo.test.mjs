// An app page's title, description and "Om appen" text (server/content/appseo.mjs, 2026-12-20).
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { appSeoTitle, appSeoDescription, appAbout, appLandingPath, appLaroplanPath, TITLE_MAX } from '../content/appseo.mjs';

const cat = (type, slug, name = slug) => ({ type, slug, name });
const geo = {
  title: 'Geogeniet', description: 'En geometriresa med former och figurer – dra och släpp!', creator_name: 'Priscilla',
  categories: [cat('subject', 'matte', 'Matte'), cat('app_type', 'spel', 'Spel'), cat('age', 'fk-2', 'FK–2'), cat('device', 'all-devices', 'Alla enheter')],
  curriculum: [{ subject_name: 'Matematik', stage: '1-3', area: 'Geometri', text: '…' }],
};

describe('app pages say what parents search for', () => {
  test('the title names the kind, the subject and the grades, and says gratis', () => {
    assert.equal(appSeoTitle(geo), 'Geogeniet – gratis spel i matte för förskoleklass–åk 2');
  });

  test('a title with a subtitle of its own, or one that would be too long, is kept as it is', () => {
    const own = { ...geo, title: 'Klockstigen – läs klockan, ställ visarna' };
    assert.equal(appSeoTitle(own), own.title);
    const long = { ...geo, title: 'Ett mycket långt namn på en app som redan säger mycket' };
    assert.ok(appSeoTitle(long).length <= TITLE_MAX);
    assert.match(appSeoTitle(long), /^Ett mycket långt namn på en app som redan säger mycket/);
  });

  test('several subjects stay out of the title; several age groups become one span', () => {
    const two = { ...geo, categories: [...geo.categories, cat('subject', 'stem', 'STEM'), cat('age', '3-6', '3–6')] };
    assert.equal(appSeoTitle(two), 'Geogeniet – gratis spel för förskoleklass–åk 6');
    assert.match(appAbout(two)[0], /^Geogeniet är ett gratis spel i matte samt NO och teknik för förskoleklass–åk 6\./);
  });

  test('an exercise is "en övning"; an app without a kind keeps its title', () => {
    const ova = { ...geo, categories: geo.categories.map((c) => (c.type === 'app_type' ? cat('app_type', 'ova', 'Öva') : c)) };
    assert.match(appAbout(ova)[0], /är en gratis övning i matte/);
    assert.equal(appSeoTitle({ ...geo, categories: geo.categories.filter((c) => c.type !== 'app_type') }), 'Geogeniet');
  });

  test('the description ends in what every app is, within 160 characters', () => {
    assert.equal(appSeoDescription(geo), 'En geometriresa med former och figurer – dra och släpp! Gratis för förskoleklass–åk 2, utan inloggning och utan reklam.');
    const long = { ...geo, description: 'x '.repeat(120) };
    assert.ok(appSeoDescription(long).length <= 160);
  });

  test('"Om appen" says where it runs, what it trains and who built it; links to its subject and the curriculum', () => {
    const [what, trains, by] = appAbout(geo);
    assert.match(what, /körs direkt i webbläsaren – på iPad, Chromebook, dator och mobil – utan nedladdning, utan inloggning och utan reklam/);
    assert.equal(trains, 'Den tränar geometri (matematik, åk 1–3) ur läroplanen Lgr22.');
    assert.match(by, /byggd av Priscilla/);
    assert.equal(appLandingPath(geo), '/appar/matte/fk-2');
    assert.deepEqual(appLaroplanPath(geo), { path: '/vad-ska-man-kunna/matematik/ak-3', subject: 'matematik', grade: '3' });
    assert.equal(appLaroplanPath({ ...geo, curriculum: [{ subject_name: 'Idrott och hälsa', stage: '4-6', area: 'Rörelse' }] }).path, '/vad-ska-man-kunna/idrott-och-halsa/ak-6');
  });
});
