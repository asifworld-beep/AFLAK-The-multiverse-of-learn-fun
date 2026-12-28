/* AFLĀK Mind Arena pure game logic — testable without a browser. */
(function(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AFLAKAcademyLogic = api;
})(typeof window !== 'undefined' ? window : globalThis, function() {
  'use strict';
  const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  function winner(board) {
    if (!Array.isArray(board) || board.length !== 9) throw new TypeError('Tic-Tac-Toe board must contain nine cells.');
    for (const line of LINES) { const [a,b,c] = line; if (board[a] && board[a] === board[b] && board[a] === board[c]) return { mark: board[a], line: [...line] }; }
    return board.every(Boolean) ? { mark: 'draw', line: [] } : null;
  }
  function minimax(board, depth, maximizing, ai='O', human='X') {
    const result = winner(board);
    if (result) return result.mark === ai ? 10-depth : result.mark === human ? depth-10 : 0;
    const mark = maximizing ? ai : human;
    let best = maximizing ? -Infinity : Infinity;
    for (let i=0;i<9;i++) if (!board[i]) { board[i]=mark; const score=minimax(board,depth+1,!maximizing,ai,human); board[i]=''; best=maximizing?Math.max(best,score):Math.min(best,score); }
    return best;
  }
  function bestMove(board, ai='O', human='X') {
    if (!Array.isArray(board) || board.length !== 9) throw new TypeError('Tic-Tac-Toe board must contain nine cells.');
    if (winner(board)) return -1;
    let best=-Infinity, move=-1;
    for(let i=0;i<9;i++) if(!board[i]) { board[i]=ai; const score=minimax(board,0,false,ai,human); board[i]=''; if(score>best){best=score;move=i;} }
    return move;
  }
  return Object.freeze({ winner, bestMove });
});
