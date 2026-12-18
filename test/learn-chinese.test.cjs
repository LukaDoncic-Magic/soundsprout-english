'use strict';

const assert = require('node:assert/strict');
const { existsSync, statSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');

global.window = global;
require('../dist/zh-data.js');
const data = window.ZH_DATA;

const checkAudio = (relPath) => {
  const full = join(__dirname, '..', 'dist', relPath);
  assert.ok(existsSync(full), 'Missing Mandarin audio: ' + relPath);
  assert.ok(statSync(full).size > 1000, 'Mandarin audio clip too small: ' + relPath);
};

test('all Mandarin tone families have 4 tones with bundled offline MP3 audio', () => {
  assert.equal(data.tones.length, 4);
  for (const group of data.tones) {
    assert.deepEqual(group.items.map(i => i.tone), [1, 2, 3, 4]);
    for (const item of group.items) {
      assert.ok(item.hanzi && item.pinyin && item.en && item.contour);
      checkAudio(item.audio);
    }
  }
});

test('all pictograph Hanzi, combos, dialogues, culture stories and challenge clips have valid assets', () => {
  assert.equal(data.hanzi.length, 12);
  for (const h of data.hanzi) {
    assert.ok(h.char && h.pinyin && h.svg && h.words.length >= 2);
    checkAudio(h.audio);
  }
  assert.equal(data.combos.length, 6);
  for (const c of data.combos) checkAudio(c.audio);

  assert.equal(data.scenes.length, 4);
  for (const s of data.scenes) {
    assert.ok(existsSync(join(__dirname, '..', 'dist', s.art)), 'Missing scene art: ' + s.art);
    for (const t of s.turns) {
      checkAudio(t.audio);
      assert.ok(t.choices.some(c => c.ok), 'Scene turn must have at least one valid choice');
      for (const c of t.choices) checkAudio(c.audio);
    }
  }

  assert.equal(data.culture.length, 7);
  for (const c of data.culture) {
    checkAudio(c.audio);
    if (c.lines) {
      for (const l of c.lines) checkAudio(l.audio);
    }
  }

  checkAudio(data.challenge.sentence.audio);
});
