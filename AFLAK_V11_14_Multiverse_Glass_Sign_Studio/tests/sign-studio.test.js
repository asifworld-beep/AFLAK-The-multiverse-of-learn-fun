const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const html = fs.readFileSync('index.html','utf8');
const js = fs.readFileSync('assets/js/sign-studio.js','utf8');
const css = fs.readFileSync('assets/css/glass-system.css','utf8');

test('Sign Studio has Learn, Communicate and Navigate modes', () => {
  for (const mode of ['learn','communicate','navigate']) {
    assert.match(html, new RegExp(`data-sign-mode="${mode}"`));
    assert.match(html, new RegExp(`data-sign-panel="${mode}"`));
  }
});

test('Sign Studio contains the embedded lesson player and searchable dictionary', () => {
  assert.match(html, /id="signVideoFrame"/);
  assert.match(html, /id="signSearchForm"/);
  assert.match(js, /raw\.githubusercontent\.com\/AI4Bharat/);
  assert.match(js, /youtube-nocookie\.com\/embed/);
});

test('Communication board can display a message and optionally speak it', () => {
  assert.match(html, /data-comm-message="I need help\."/);
  assert.match(html, /id="communicationSpeakBtn"/);
  assert.match(html, /id="communicationCustomInput"/);
  assert.match(js, /speechSynthesis\.speak/);
});

test('Navigation panel has direct view commands', () => {
  for (const view of ['home','missions','reading','library','ideas','self']) assert.match(html, new RegExp(`data-sign-view="${view}"`));
});

test('Glass system includes fallback and reduced-motion support', () => {
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /@supports not/);
  assert.match(css, /backdrop-filter:blur/);
});

test('Sign Studio is reachable from desktop and mobile navigation', () => {
  assert.match(html, /id="signStudioBtn"/);
  assert.match(html, /id="moreSignStudioBtn"/);
  assert.match(js, /signStudioBtn/);
  assert.match(js, /moreSignStudioBtn/);
});

test('Only the voice script creates the single floating voice control', () => {
  const voice = fs.readFileSync('assets/js/voice-conversation.js','utf8');
  assert.match(voice, /b\.id='aflak-voice-control'/);
  assert.match(voice, /duplicates\.slice\(1\)/);
  assert.doesNotMatch(html, /id="aflak-voice-control"/);
});

test('Sign Studio core controls are included in the localization pack', () => {
  const i18n = fs.readFileSync('assets/js/localization.js','utf8');
  for (const key of ['Sign Studio','Learn ISL','Show a message','Navigate','Speak message','Camera shortcuts','Write a message…']) {
    assert.ok(i18n.includes(`['${key}'`), `missing localized key: ${key}`);
  }
});

test('Camera shortcut starts only from the explicit Sign Studio action', () => {
  const gestures = fs.readFileSync('assets/js/gesture-controls.js','utf8');
  assert.match(gestures, /signOpenHandShortcuts.*addEventListener\('click', open\)/);
  assert.doesNotMatch(html, /id="gestureBtn"/);
});
