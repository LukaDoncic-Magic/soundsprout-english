'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');

global.window = global;
require('../dist/sound-match-board.js');
require('../dist/sound-match-puzzles.js');

const rules = window.SoundMatchBoard;
const puzzles = window.SoundMatchPuzzles;

for (const puzzle of puzzles.levels) {
  test(puzzle.id + ' has a unique opening and requires both moves', () => {
    assert.equal(puzzle.board.length, rules.size ** 2);
    assert.ok(puzzle.board.every(tile => puzzles.palette.includes(tile)));
    assert.deepEqual(rules.matches(puzzle.board), []);
    assert.equal(puzzles.winningMove(puzzle, puzzle.board, 0, 1), null);

    const winningOpenings = [];
    for (const opening of rules.legalMoves(puzzle.board)) {
      const next = puzzles.finishMove(puzzle, opening, 1);
      assert.deepEqual(puzzles.finishMove(puzzle, opening, 1), next);
      assert.ok(next.stable);
      assert.ok(next.collected < puzzle.quota);
      const closing = puzzles.winningMove(puzzle, next.board, next.collected, 1);
      if (!closing) continue;
      const move = [...rules.legalMoves(next.board)].find(({indices}) =>
        indices[0] === closing[0] && indices[1] === closing[1]);
      const finish = puzzles.finishMove(puzzle, move, 0);
      assert.ok(finish.stable);
      assert.ok(next.collected + finish.collected >= puzzle.quota);
      winningOpenings.push(opening.indices);
    }

    assert.equal(winningOpenings.length, 1);
    assert.deepEqual(puzzles.winningMove(puzzle, puzzle.board, 0, 2), winningOpenings[0]);
  });
}
