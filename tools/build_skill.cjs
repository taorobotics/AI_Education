#!/usr/bin/env node
'use strict';

// Run from any directory. The build reads only local, public metadata and
// original lessons. No reader, network access or browser storage is needed.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const args = process.argv.slice(2);
if (args.length && (args.length !== 1 || args[0] !== '--check')) {
  console.error('Usage: node tools/build_skill.cjs [--check]');
  process.exit(2);
}
const target = 'skills/textbook-shelf/assets/index.json';
const root = path.resolve(__dirname, '..');

global.window = {};
for (const name of ['catalog', 'previews', 'spots', 'stem', 'arts', 'lessons', 'pk-words']) {
  require('../src/' + name + '.js');
}
const {CATALOG, SPOTS, previewFor, BookLessons, WordBank} = window;
const lessons = [];
const lessonIds = new Map();
const bookIds = new Set();
const nonempty = value => typeof value === 'string' && value.trim().length > 0;

function lessonIndex({title, question, intro, prompt, explanation, quiz}) {
  const {question: test, answers, correct, why} = quiz;
  assert.ok([title, question, intro, prompt, explanation, test, why].every(nonempty), title);
  assert.ok(answers.length === 3 && answers.every(nonempty), title);
  assert.ok(Number.isInteger(correct) && correct >= 0 && correct < answers.length, title);
  const item = {title, question, intro, prompt, explanation, quiz: {question: test, answers, correct, why}};
  // Several foreign-language activities share titles. Answer order also matters.
  const key = JSON.stringify(item);
  if (!lessonIds.has(key)) {
    lessonIds.set(key, lessons.length);
    lessons.push(item);
  }
  return lessonIds.get(key);
}

const books = CATALOG.map(book => {
  const {id, grade, stage, system, subject, term, publisher, edition, title,
         revised, year = '', url, urlKind, pages, sha256} = book;
  assert.ok(!bookIds.has(id), 'Duplicate book ID: ' + id);
  bookIds.add(id);
  assert.ok([id, stage, system, subject, term, publisher, edition, title, url, urlKind].every(nonempty), id);
  assert.ok(Number.isInteger(grade) && grade >= 1 && grade <= 9, id);
  assert.ok(typeof revised === 'boolean' && typeof year === 'string', id);

  const entries = BookLessons.orderedLessons(book);
  const indices = entries.map(lessonIndex);
  // Both references are global, zero-based indices into lessons. The position
  // in book.lessons determines the reader page (1, 3, 5...). PDF pages are 1-based.
  const spots = (SPOTS[id] || []).map(({page, label, lesson}) => {
    const position = entries.findIndex(entry => entry.key === lesson);
    assert.ok(position >= 0 && nonempty(label), id + ': unknown PDF marker ' + lesson);
    assert.ok(Number.isInteger(page) && page > 0 && page <= pages, id + ': invalid PDF page ' + page);
    assert.match(sha256, /^[0-9a-f]{64}$/, id);
    return {page, label, lesson: indices[position]};
  });
  return {id, grade, stage, system, subject, term, publisher, edition, title,
          revised, year, url, urlKind, previewCount: previewFor(book).length,
          lessons: indices, spots, ...(spots.length ? {sha256} : {})};
});
for (const id of Object.keys(SPOTS)) assert.ok(bookIds.has(id), 'Unknown book ID in spots: ' + id);

const banks = WordBank.samples.map(({grade, name, words}) => ({
  grade, name, words: words.map(({en, zh, hint}) => ({en, zh, hint}))
}));

// One record per line keeps changes reviewable even for the full catalog.
const fields = Object.entries({books, lessons, banks}).map(([key, records]) =>
  '  "' + key + '": [\n' + records.map(row => '    ' + JSON.stringify(row)).join(',\n') + '\n  ]'
);
function publish(name, data) {
  const output = path.join(root, name);
  if (args[0] === '--check') {
    if (!fs.existsSync(output) || fs.readFileSync(output, 'utf8').replace(/\r\n/g,'\n') !== data) {
      console.error(name + ' is missing or stale. Run node tools/build_skill.cjs to regenerate it.');
      process.exit(1);
    }
  } else {
    fs.mkdirSync(path.dirname(output), {recursive: true});
    fs.writeFileSync(output, data, 'utf8');
  }
}
publish(target, '{\n' + fields.join(',\n') + '\n}\n');

// Keep the site's copy buttons and platform guides identical to the four READMEs.
const guides = {};
for (const lang of ['zh', 'zh-Hant', 'en', 'ja']) {
  const file = lang === 'zh' ? 'README.md' : 'i18n/README.' + lang + '.md';
  const readme = fs.readFileSync(path.join(root, file), 'utf8').replace(/\r\n/g, '\n');
  const chapter = readme.split('## <a name="skill">')[1].split('## <a name="labs">')[0];
  const prompts = Array.from(chapter.matchAll(/^```text\n([\s\S]+?)\n```$/gm), m => m[1]);
  const steps = Array.from(chapter.matchAll(/^\*\*0[12]\s+(.+?)\*\*$/gm), m => m[1]);
  const platforms = Array.from(chapter.matchAll(/<summary><strong>([^<]+)<\/strong><\/summary>\s*([\s\S]*?)\s*<\/details>/g),
    m => ({name: m[1], text: m[2]}));
  assert.equal(prompts.length, 2, file);
  assert.equal(steps.length, 2, file);
  assert.equal(platforms.length, 6, file);
  guides[lang] = {steps, prompts, platforms};
}
publish('src/skill-guides.js', '// Generated by tools/build_skill.cjs from the four READMEs.\n' +
  'const shelfSkillGuides = ' + JSON.stringify(guides, null, 2) + ';\n');
console.log('%s: %d books, %d lessons (%d titles), %d PDF markers, %d word lists',
  target, books.length, lessons.length, new Set(lessons.map(l => l.title)).size,
  books.reduce((n, b) => n + b.spots.length, 0), banks.length);
