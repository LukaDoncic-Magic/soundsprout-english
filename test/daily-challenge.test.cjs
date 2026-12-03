'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { existsSync } = require('node:fs');
const { join } = require('node:path');

global.window = global;
require('../dist/practice-games-data.js');
require('../dist/daily/day-data.js');
const model = window.SoundSproutDay;

test('every visitor uses the same Beijing date and future or impossible links fall back', () => {
  assert.equal(model.today(new Date('2026-12-03T15:59:59Z')), '2026-12-03');
  assert.equal(model.today(new Date('2026-12-03T16:00:00Z')), '2026-12-04');
  assert.equal(model.challengeDate('2026-02-30', '2026-12-03'), '2026-12-03');
  assert.equal(model.challengeDate('2026-12-04', '2026-12-03'), '2026-12-03');
  assert.equal(model.challengeDate('2026-06-05', '2026-12-03'), '2026-06-05');
});

test('archive links reproduce three answerable questions with real audio', () => {
  for (let day = 1; day <= 16; day++) {
    const date = '2026-01-' + String(day).padStart(2, '0');
    const opened = model.plan(date);
    assert.deepEqual(opened, model.plan(date));
    assert.deepEqual(opened.questions.map(question => question.sentence), [false, false, true]);
    assert.notEqual(opened.questions[0].answer.en, opened.questions[1].answer.en);
    for (const question of opened.questions) {
      assert.ok(question.options.some(option => option.en === question.answer.en));
      assert.ok(existsSync(join(__dirname, '..', 'dist', question.audio)), question.audio);
      for (const option of question.options) {
        if (option.art.startsWith('art/')) assert.ok(existsSync(join(__dirname, '..', 'dist', option.art)), option.art);
      }
    }
  }
});

test('a run completed yesterday preserves the streak until the end of today', () => {
  const history = Object.fromEntries(['2026-12-01','2026-12-02'].map(day => [day, [true,false,false]]));
  assert.equal(model.streak(history, '2026-12-03'), 2);
  assert.equal(model.streak(history, '2026-12-04'), 0);
  assert.equal(model.streak({...history, '2026-12-03':[false,false,false]}, '2026-12-03'), 3);
});
