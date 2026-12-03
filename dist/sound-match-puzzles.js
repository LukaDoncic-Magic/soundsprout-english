'use strict';

window.SoundMatchPuzzles = (() => {
  const rules = window.SoundMatchBoard;
  const palette = ['sheep', 'ship', 'fish', 'key', 'cat'];
  const levels = [
    {
      id:'rescue-ferry', name:'渡船登船口', goal:'sheep', seed:3912002,
      rows:['312240', '212410', '343303', '113203', '322021', '244323']
    },
    {
      id:'rescue-pier', name:'码头二号门', goal:'ship', seed:16570249,
      rows:['331031', '403134', '204142', '321040', '202230', '402033']
    },
    {
      id:'rescue-tide', name:'海湾最后一班', goal:'sheep', seed:8572343,
      rows:['011431', '322023', '214112', '242244', '321031', '400201']
    }
  ].map(({rows, ...level}) => ({
    ...level, moves:2, quota:6, board:[...rows.join('')].map(tile => palette[Number(tile)])
  }));

  function refill(puzzle, board, cleared, movesLeft, cascade) {
    // The result depends only on the shared puzzle and the current move and cascade.
    let state = (puzzle.seed ^ Math.imul(movesLeft + 1, 0x9e3779b9) ^ Math.imul(cascade, 0x85ebca6b)) >>> 0;
    return rules.refill(board, cleared, palette, () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 0x100000000;
    });
  }

  function finishMove(puzzle, move, movesLeft) {
    let {board, cleared} = move;
    let collected = 0;
    let cascade = 0;
    while (cleared.length && cascade < rules.maxCascades) {
      collected += cleared.filter(index => board[index] === puzzle.goal).length;
      board = refill(puzzle, board, cleared, movesLeft, ++cascade).board;
      cleared = rules.matches(board);
    }
    return {board, collected, stable:cleared.length === 0};
  }

  function winningMove(puzzle, board, collected, movesLeft) {
    if (movesLeft < 1) return null;
    for (const move of rules.legalMoves(board)) {
      const remaining = movesLeft - 1;
      const result = finishMove(puzzle, move, remaining);
      const total = collected + result.collected;
      if (total >= puzzle.quota || (result.stable && winningMove(puzzle, result.board, total, remaining))) {
        return move.indices;
      }
    }
    return null;
  }

  return { levels, palette, refill, finishMove, winningMove };
})();
