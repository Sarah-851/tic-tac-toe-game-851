import React, { useState, useEffect } from 'react';

const TicTacToe = () => {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const [winner, setWinner] = useState(null);
  const [winningLine, setWinningLine] = useState([]);
  const [scores, setScores] = useState({ X: 0, O: 0, draws: 0 });
  const [gameMode, setGameMode] = useState('menu'); // 'menu', '1player', '2player'
  const [isComputerThinking, setIsComputerThinking] = useState(false);
  const [ComputerDifficulty, setComputerDifficulty] = useState('medium'); // 'easy', 'medium', 'hard'

  // All possible winning combinations
  const winningCombinations = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6] // Diagonals
  ];

  // Check for winner
  const checkWinner = (squares) => {
    for (let combination of winningCombinations) {
      const [a, b, c] = combination;
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return { winner: squares[a], line: combination };
      }
    }
    return { winner: null, line: [] };
  };

  // Minimax algorithm for Computer (Hard difficulty)
  const minimax = (squares, depth, isMaximizing) => {
    const result = checkWinner(squares);

    // Terminal states
    if (result.winner === 'O') return 10 - depth; // Computer wins
    if (result.winner === 'X') return depth - 10; // Human wins
    if (squares.every(square => square !== null)) return 0; // Draw

    if (isMaximizing) {
      let bestScore = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (!squares[i]) {
          squares[i] = 'O';
          const score = minimax(squares, depth + 1, false);
          squares[i] = null;
          bestScore = Math.max(score, bestScore);
        }
      }
      return bestScore;
    } else {
      let bestScore = Infinity;
      for (let i = 0; i < 9; i++) {
        if (!squares[i]) {
          squares[i] = 'X';
          const score = minimax(squares, depth + 1, true);
          squares[i] = null;
          bestScore = Math.min(score, bestScore);
        }
      }
      return bestScore;
    }
  };

  // Get best move for Computer (Hard difficulty)
  const getBestMove = (squares) => {
    let bestScore = -Infinity;
    let bestMove = -1;

    for (let i = 0; i < 9; i++) {
      if (!squares[i]) {
        squares[i] = 'O';
        const score = minimax(squares, 0, false); // Human's turn next
        squares[i] = null;
        if (score > bestScore) {
          bestScore = score;
          bestMove = i;
        }
      }
    }
    return bestMove;
  };

  // Get random avComputerlable move (Easy Computer)
  const getRandomMove = (squares) => {
    const avComputerlableMoves = [];
    for (let i = 0; i < 9; i++) {
      if (!squares[i]) {
        avComputerlableMoves.push(i);
      }
    }
    return avComputerlableMoves.length > 0 
      ? avComputerlableMoves[Math.floor(Math.random() * avComputerlableMoves.length)]
      : -1;
  };

  // Get smart move with some randomness (Medium Computer)
  const getMediumMove = (squares) => {
    // 70% chance to play optimally, 30% chance to play randomly
    if (Math.random() < 0.7) {
      return getBestMove(squares);
    } else {
      return getRandomMove(squares);
    }
  };

  // Check for immediate win or block (used in Medium Computer)
  const getStrategicMove = (squares) => {
    // First check if Computer can win
    for (let i = 0; i < 9; i++) {
      if (!squares[i]) {
        squares[i] = 'O';
        if (checkWinner(squares).winner === 'O') {
          squares[i] = null;
          return i;
        }
        squares[i] = null;
      }
    }

    // Then check if need to block player
    for (let i = 0; i < 9; i++) {
      if (!squares[i]) {
        squares[i] = 'X';
        if (checkWinner(squares).winner === 'X') {
          squares[i] = null;
          return i;
        }
        squares[i] = null;
      }
    }

    return -1;
  };

  // Get Computer move based on difficulty
  const getComputerMove = (squares, difficulty) => {
    switch (difficulty) {
      case 'easy':
        // 80% random, 20% strategic
        if (Math.random() < 0.2) {
          const strategicMove = getStrategicMove(squares);
          return strategicMove !== -1 ? strategicMove : getRandomMove(squares);
        }
        return getRandomMove(squares);
      
      case 'medium':
        // Always check for immediate win/block, then 70% optimal
        const strategicMove = getStrategicMove(squares);
        if (strategicMove !== -1) {
          return strategicMove;
        }
        return getMediumMove(squares);
      
      case 'hard':
        // Always optimal play
        return getBestMove(squares);
      
      default:
        return getBestMove(squares);
    }
  };

  // Handle square click
  const handleClick = (index) => {
    setBoard(prevBoard => {
      if (prevBoard[index] || winner || (gameMode === '1player' && !isXNext)) return prevBoard;

      const newBoard = [...prevBoard];
      newBoard[index] = isXNext ? 'X' : 'O';
      setIsXNext(!isXNext);
      return newBoard;
    });
  };

  // Computer move effect
  useEffect(() => {
    if (gameMode === '1player' && !isXNext && !winner) {
      setIsComputerThinking(true);

      const timer = setTimeout(() => {
        setBoard(prevBoard => {
          const bestMove = getComputerMove(prevBoard, ComputerDifficulty);
          if (bestMove !== -1) {
            const newBoard = [...prevBoard];
            newBoard[bestMove] = 'O';
            setIsXNext(true); // Computer finished, human's turn
            return newBoard;
          }
          return prevBoard;
        });
        setIsComputerThinking(false);
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [board, isXNext, gameMode, winner, ComputerDifficulty]);

  // Check for winner or draw after each move
  useEffect(() => {
    const result = checkWinner(board);
    if (result.winner) {
      setWinner(result.winner);
      setWinningLine(result.line);
      setScores(prev => ({ ...prev, [result.winner]: prev[result.winner] + 1 }));
    } else if (board.every(square => square !== null)) {
      setWinner('draw');
      setScores(prev => ({ ...prev, draws: prev.draws + 1 }));
    }
  }, [board]);

  // Reset game
  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setWinner(null);
    setWinningLine([]);
    setIsComputerThinking(false);
  };

  // Reset scores and go back to menu
  const resetToMenu = () => {
    setGameMode('menu');
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setWinner(null);
    setWinningLine([]);
    setScores({ X: 0, O: 0, draws: 0 });
    setIsComputerThinking(false);
    setComputerDifficulty('medium');
  };

  // Reset scores only
  const resetScores = () => {
    setScores({ X: 0, O: 0, draws: 0 });
  };

  // Start game mode
  const startGame = (mode) => {
    setGameMode(mode);
    resetGame();
  };

  // Start 1-player game with difficulty
  const start1PlayerGame = (difficulty) => {
    setComputerDifficulty(difficulty);
    setGameMode('1player');
    resetGame();
  };

  // Get square styling
  const getSquareClass = (index) => {
    const classes = [
      "w-20 h-20 border-2 border-gray-400 bg-white text-4xl font-bold rounded-lg shadow-md transition-all duration-200 hover:bg-gray-50 hover:shadow-lg",
      winningLine.includes(index) && "bg-green-200 text-green-800 border-green-400",
      board[index] === 'X' && "text-blue-600",
      board[index] === 'O' && "text-red-600",
      (board[index] || winner || isComputerThinking) ? "cursor-not-allowed" : "cursor-pointer"
    ];
    return classes.filter(Boolean).join(' ');
  };

  // Menu Screen
  if (gameMode === 'menu') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-100 to-purple-100 p-8">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
          <h1 className="text-4xl font-bold text-center mb-8 text-gray-800">Tic Tac Toe</h1>
          
          <div className="space-y-6">
            {/* 1 Player Section */}
            <div>
              <h2 className="text-xl font-semibold text-gray-700 mb-3">🤖 1 Player (vs Computer)</h2>
              <div className="space-y-2">
                <button
                  onClick={() => start1PlayerGame('easy')}
                  className="w-full py-3 bg-green-500 text-white text-lg font-semibold rounded-lg hover:bg-green-600 transition-colors duration-200 shadow-md hover:shadow-lg"
                >
                  😊 Easy Computer
                </button>
                <button
                  onClick={() => start1PlayerGame('medium')}
                  className="w-full py-3 bg-yellow-500 text-white text-lg font-semibold rounded-lg hover:bg-yellow-600 transition-colors duration-200 shadow-md hover:shadow-lg"
                >
                  😐 Medium Computer
                </button>
                <button
                  onClick={() => start1PlayerGame('hard')}
                  className="w-full py-3 bg-red-500 text-white text-lg font-semibold rounded-lg hover:bg-red-600 transition-colors duration-200 shadow-md hover:shadow-lg"
                >
                  😈 Hard Computer (Unbeatable)
                </button>
              </div>
            </div>

            {/* 2 Player Section */}
            <div>
              <h2 className="text-xl font-semibold text-gray-700 mb-3">👥 2 Players</h2>
              <button
                onClick={() => startGame('2player')}
                className="w-full py-4 bg-blue-600 text-white text-lg font-semibold rounded-lg hover:bg-blue-700 transition-colors duration-200 shadow-md hover:shadow-lg"
              >
                👥 Player vs Player
              </button>
            </div>
          </div>

          <div className="mt-8 text-sm text-gray-600 text-center space-y-2">
            <p className="font-semibold">Computer Difficulty Levels:</p>
            <p>😊 <strong>Easy:</strong> Makes mistakes, good for beginners</p>
            <p>😐 <strong>Medium:</strong> Smart but not perfect</p>
            <p>😈 <strong>Hard:</strong> Perfect play, impossible to beat</p>
          </div>
        </div>
      </div>
    );
  }

  // Game Screen
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-100 to-purple-100 p-8">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Tic Tac Toe</h1>
          <div className="text-sm bg-gray-100 px-3 py-1 rounded-full">
            {gameMode === '1player' ? (
              <span>
                🤖 vs Computer ({ComputerDifficulty === 'easy' ? '😊 Easy' : 
                          ComputerDifficulty === 'medium' ? '😐 Medium' : 
                          '😈 Hard'})
              </span>
            ) : (
              '👥 2 Players'
            )}
          </div>
        </div>

        {/* Scoreboard */}
        <div className="grid grid-cols-3 gap-4 mb-6 text-center">
          <div className="bg-blue-50 p-3 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">X</div>
            <div className="text-sm text-blue-700">
              {gameMode === '1player' ? 'You' : 'Player 1'}
            </div>
            <div className="text-lg text-blue-800">{scores.X}</div>
          </div>
          <div className="bg-gray-50 p-3 rounded-lg">
            <div className="text-lg font-semibold text-gray-600">Draws</div>
            <div className="text-lg text-gray-800">{scores.draws}</div>
          </div>
          <div className="bg-red-50 p-3 rounded-lg">
            <div className="text-2xl font-bold text-red-600">O</div>
            <div className="text-sm text-red-700">
              {gameMode === '1player' ? 'Computer' : 'Player 2'}
            </div>
            <div className="text-lg text-red-800">{scores.O}</div>
          </div>
        </div>

        {/* Game Status */}
        <div className="text-center mb-6">
          {winner ? (
            <div className="text-xl font-semibold">
              {winner === 'draw' ? (
                <span className="text-gray-600">It's a Draw! 🤝</span>
              ) : gameMode === '1player' ? (
                <span className={winner === 'X' ? 'text-blue-600' : 'text-red-600'}>
                  {winner === 'X' ? 'You Win! 🎉' : 'Computer Wins! 🤖'}
                </span>
              ) : (
                <span className={winner === 'X' ? 'text-blue-600' : 'text-red-600'}>
                  Player {winner} Wins! 🎉
                </span>
              )}
            </div>
          ) : isComputerThinking ? (
            <div className="text-xl font-semibold text-red-600">
              Computer is thinking... 🤔
            </div>
          ) : (
            <div className="text-xl font-semibold text-gray-700">
              {gameMode === '1player' ? (
                isXNext ? "Your turn (X)" : "Computer's turn (O)"
              ) : (
                <>
                  Player <span className={isXNext ? 'text-blue-600' : 'text-red-600'}>
                    {isXNext ? 'X' : 'O'}
                  </span>'s Turn
                </>
              )}
            </div>
          )}
        </div>

        {/* Game Board */}
        <div className="grid grid-cols-3 gap-3 mb-6 justify-items-center">
          {board.map((square, index) => (
            <button
              key={index}
              className={getSquareClass(index)}
              onClick={() => handleClick(index)}
              disabled={square || winner || isComputerThinking || (gameMode === '1player' && !isXNext)}
              aria-label={`Square ${index + 1}, ${square || 'empty'}`}
            >
              {square}
            </button>
          ))}
        </div>

        {/* Control Buttons */}
        <div className="flex gap-2 justify-center flex-wrap">
          <button
            onClick={resetGame}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors duration-200 shadow-md hover:shadow-lg"
          >
            New Game
          </button>
          <button
            onClick={resetScores}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg font-semibold hover:bg-gray-700 transition-colors duration-200 shadow-md hover:shadow-lg"
          >
            Reset Scores
          </button>
          <button
            onClick={resetToMenu}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition-colors duration-200 shadow-md hover:shadow-lg"
          >
            Main Menu
          </button>
        </div>

        {/* Instructions */}
        <div className="mt-6 text-sm text-gray-600 text-center">
          {gameMode === '1player' ? (
            <div>
              <p>You are X. Click any empty square to make your move.</p>
              <p className="mt-1">
                Playing agComputernst {ComputerDifficulty === 'easy' ? 'Easy Computer - makes mistakes!' : 
                               ComputerDifficulty === 'medium' ? 'Medium Computer - plays smart!' : 
                               'Hard Computer - perfect play!'}
              </p>
            </div>
          ) : (
            <p>Click on any empty square to make your move! First to get three in a row wins.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default TicTacToe;