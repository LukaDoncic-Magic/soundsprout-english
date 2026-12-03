'use strict';

window.SoundMatchBoard = (() => {
  const size = 6;
  const length = size * size;
  const maxCascades = 16;
  const pick = (choices, random = Math.random) => choices[Math.floor(random() * choices.length)];

  function neighbor(index, dx, dy) {
    const column = index % size + dx;
    const row = Math.floor(index / size) + dy;
    return column >= 0 && column < size && row >= 0 && row < size ? row * size + column : -1;
  }

  function swap(board, from, to) {
    const next = board.slice();
    [next[from], next[to]] = [next[to], next[from]];
    return next;
  }

  function matches(board) {
    const found = new Set();

    function scan(start, stride) {
      let first = 0;
      for (let end = 1; end <= size; end++) {
        if (end < size && board[start + end * stride] === board[start + first * stride]) continue;
        if (end - first >= 3) {
          for (let offset = first; offset < end; offset++) found.add(start + offset * stride);
        }
        first = end;
      }
    }

    for (let line = 0; line < size; line++) {
      scan(line * size, 1);
      scan(line, size);
    }
    return [...found];
  }

  function* legalMoves(board) {
    for (let index = 0; index < length; index++) {
      for (const next of [neighbor(index, 1, 0), neighbor(index, 0, 1)]) {
        if (next < 0 || board[index] === board[next]) continue;
        const moved = swap(board, index, next);
        const cleared = matches(moved);
        if (cleared.length) yield {indices:[index, next], board:moved, cleared};
      }
    }
  }

  function findMove(board, goal) {
    for (const move of legalMoves(board)) {
      if (!goal || move.cleared.some(tile => move.board[tile] === goal)) return move.indices;
    }
    return null;
  }

  function create(palette, goal) {
    function fill(seedGoal = false) {
      const board = [];
      for (let index = 0; index < length; index++) {
        const canPlace = type =>
          !(index % size >= 2 && board[index - 1] === type && board[index - 2] === type) &&
          !(index >= size * 2 && board[index - size] === type && board[index - size * 2] === type);
        // This fallback creates a target move by swapping the second cell down.
        if (seedGoal && [0, 2, size + 1].includes(index)) board.push(goal);
        else board.push(pick(palette.filter(type => canPlace(type) && !(seedGoal && index === 1 && type === goal))));
      }
      return board;
    }

    for (let attempt = 0; attempt < 12; attempt++) {
      const board = fill();
      if (findMove(board, goal)) return board;
    }
    return fill(true);
  }

  function refill(board, cleared, palette, random) {
    const removed = new Set(cleared);
    const next = Array(length);
    const falling = [];
    for (let column = 0; column < size; column++) {
      let destination = length - size + column;
      for (let source = destination; source >= 0; source -= size) {
        if (removed.has(source)) continue;
        next[destination] = board[source];
        if (destination !== source) falling.push(destination);
        destination -= size;
      }
      for (; destination >= 0; destination -= size) {
        next[destination] = pick(palette, random);
        falling.push(destination);
      }
    }
    return { board: next, falling };
  }

  return { size, maxCascades, neighbor, swap, matches, legalMoves, findMove, create, refill };
})();
