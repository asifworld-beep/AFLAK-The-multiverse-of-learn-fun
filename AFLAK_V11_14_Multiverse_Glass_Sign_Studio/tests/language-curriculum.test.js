const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require.resolve('../assets/js/academy-experience.js'), 'utf8');
const start = source.indexOf('const LANGUAGES = ');
assert.notEqual(start, -1, 'language dataset must exist');
const open = source.indexOf('{', start);
let depth = 0, quote = null, escaped = false, end = -1;
for (let i = open; i < source.length; i++) {
  const ch = source[i];
  if (quote) { if (escaped) escaped = false; else if (ch === '\\') escaped = true; else if (ch === quote) quote = null; continue; }
  if (ch === '"' || ch === "'") { quote = ch; continue; }
  if (ch === '{') depth++;
  if (ch === '}' && --depth === 0) { end = i + 1; break; }
}
const curriculum = vm.runInNewContext(`(${source.slice(open, end)})`);
const categories = new Set(['greetings','everyday','travel','kindness']);

test('ten target language paths are bundled', () => assert.equal(Object.keys(curriculum).length, 10));
test('each beginner path has twelve phrases', () => Object.values(curriculum).forEach(lang => assert.equal(lang.items.length, 12)));
test('every phrase has category, meaning, target script and reading guide', () => {
  for (const [code, lang] of Object.entries(curriculum)) {
    assert.ok(lang.name && lang.tag, code);
    for (const item of lang.items) {
      assert.equal(item.length, 4, `${code}: ${item}`);
      assert.ok(categories.has(item[0]), `${code}: invalid category ${item[0]}`);
      item.slice(1).forEach(value => assert.ok(String(value).trim(), `${code}: empty phrase field`));
    }
  }
});
test('every path contains at least one travel and greeting phrase', () => {
  for (const [code, lang] of Object.entries(curriculum)) {
    assert.ok(lang.items.some(x => x[0] === 'greetings'), code);
    assert.ok(lang.items.some(x => x[0] === 'travel'), code);
  }
});
