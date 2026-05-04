export const teachers = [
  {
    id: "unicorn",
    name: "Luna",
    title: "Moonbeam Unicorn",
    shortTitle: "Unicorn",
    worldLabel: "Moon Meadow",
    accentMood: "soft and sparkly",
    portrait: "./assets/teachers/unicorn.svg",
    greeting: "Hello, little star. Let us find gentle chess moves.",
    intro: "Luna teaches with moonlight, calm colors, and tiny cheers.",
    voice: {
      pitch: 1.25,
      rate: 0.92
    }
  },
  {
    id: "dinosaur",
    name: "Moss",
    title: "Starlight Dinosaur",
    shortTitle: "Dinosaur",
    worldLabel: "Fern Hollow",
    accentMood: "steady and brave",
    portrait: "./assets/teachers/dinosaur.svg",
    greeting: "Tiny roar. We can learn one square at a time.",
    intro: "Moss teaches slowly, proudly, and with cozy forest sparkles.",
    voice: {
      pitch: 0.92,
      rate: 0.88
    }
  }
];

const files = "abcdefgh".split("");
const darkSquares = [];
const topRow = [];
const kingRing = [];
const rookUpMoves = [];
const rookSideMoves = [];

for (let rank = 1; rank <= 8; rank += 1) {
  for (let fileIndex = 0; fileIndex < files.length; fileIndex += 1) {
    const file = files[fileIndex];
    const square = `${file}${rank}`;
    const isDark = (fileIndex + rank) % 2 === 1;

    if (isDark) {
      darkSquares.push(square);
    }

    if (rank === 8) {
      topRow.push(square);
    }
  }
}

for (let fileIndex = 3; fileIndex <= 5; fileIndex += 1) {
  for (let rank = 3; rank <= 5; rank += 1) {
    const square = `${files[fileIndex]}${rank}`;

    if (square !== "e4") {
      kingRing.push(square);
    }
  }
}

for (let rank = 5; rank <= 8; rank += 1) {
  rookUpMoves.push(`d${rank}`);
}

for (let fileIndex = 0; fileIndex < files.length; fileIndex += 1) {
  const square = `${files[fileIndex]}4`;

  if (square !== "d4") {
    rookSideMoves.push(square);
  }
}

export const chapters = [
  {
    id: "board",
    title: "Meet the Board",
    chapterNumber: 1,
    description: "Learn the board, the colors, and the far top row.",
    rewardLine: "A new sparkle wakes up in the sky.",
    steps: [
      {
        id: "board-hello",
        mode: "lesson",
        text: "This is our chess board.",
        prompt: "Tap next when you are ready.",
        board: {
          highlights: ["d4", "e4", "d5", "e5"]
        }
      },
      {
        id: "board-glow",
        mode: "exercise",
        text: "Tap the glowing square.",
        prompt: "Find the bright square.",
        board: {
          highlights: ["d4"]
        },
        exercise: {
          type: "tap-one",
          correctSquares: ["d4"],
          successLine: "You found it.",
          hintLine: "Look for the shining square."
        },
        rescue: {
          firstRetry: "Let us look again.",
          secondRetry: "The bright square is softly glowing.",
          revealLine: "There it is. We can keep going."
        }
      },
      {
        id: "board-colors",
        mode: "lesson",
        text: "Some squares are light. Some squares are dark.",
        prompt: "The board makes a checker pattern.",
        board: {
          highlights: ["c3", "d4", "e5", "f6"]
        }
      },
      {
        id: "board-dark",
        mode: "exercise",
        text: "Tap a dark square.",
        prompt: "Any dark square is lovely.",
        board: {
          highlights: []
        },
        exercise: {
          type: "tap-one",
          correctSquares: darkSquares,
          successLine: "Yes. That is a dark square.",
          hintLine: "Dark squares look warm and brown."
        },
        rescue: {
          firstRetry: "Try one of the darker squares.",
          secondRetry: "Here is a gentle glow on the dark ones.",
          revealLine: "We found a dark square together."
        }
      },
      {
        id: "board-far",
        mode: "lesson",
        text: "The top row is far away.",
        prompt: "The bottom row feels close. The top row feels high.",
        board: {
          highlights: topRow
        }
      },
      {
        id: "board-top",
        mode: "exercise",
        text: "Tap a square on the top row.",
        prompt: "Reach all the way up.",
        board: {
          highlights: []
        },
        exercise: {
          type: "tap-one",
          correctSquares: topRow,
          successLine: "You reached the top row.",
          hintLine: "The top row is the highest line."
        },
        rescue: {
          firstRetry: "Try the very top of the board.",
          secondRetry: "The top row is softly shining now.",
          revealLine: "That row at the top is the one."
        }
      },
      {
        id: "board-finish",
        mode: "lesson",
        text: "You know your way around the board.",
        prompt: "Your teacher saved a sparkle for you.",
        board: {
          highlights: ["d4", "e4", "d5", "e5"]
        },
        completeChapter: true
      }
    ]
  },
  {
    id: "pawn",
    title: "Meet the Pawn",
    chapterNumber: 2,
    description: "See how a pawn walks forward and captures on a slant.",
    rewardLine: "Another sparkle joins your teacher's sky.",
    steps: [
      {
        id: "pawn-hello",
        mode: "lesson",
        text: "This is a pawn. Pawns walk forward.",
        prompt: "A pawn likes to march ahead.",
        board: {
          pieces: [{ square: "e2", kind: "pawn" }],
          highlights: ["e2", "e3"]
        }
      },
      {
        id: "pawn-forward",
        mode: "exercise",
        text: "Tap where the pawn goes.",
        prompt: "The pawn starts on e2.",
        board: {
          pieces: [{ square: "e2", kind: "pawn" }],
          highlights: ["e2"]
        },
        exercise: {
          type: "tap-one",
          correctSquares: ["e3"],
          move: {
            from: "e2"
          },
          successLine: "Yes. The pawn moved forward one square.",
          hintLine: "Pawns walk straight ahead."
        },
        rescue: {
          firstRetry: "Try the square just in front.",
          secondRetry: "The next square is glowing now.",
          revealLine: "That front square is the move."
        }
      },
      {
        id: "pawn-first-step",
        mode: "lesson",
        text: "On the first move, a pawn may go two squares.",
        prompt: "A brand new pawn can take a bigger first step.",
        board: {
          pieces: [{ square: "e2", kind: "pawn" }],
          highlights: ["e3", "e4"]
        }
      },
      {
        id: "pawn-long-step",
        mode: "exercise",
        text: "Tap the long first move.",
        prompt: "The pawn can reach two squares ahead.",
        board: {
          pieces: [{ square: "e2", kind: "pawn" }],
          highlights: ["e2"]
        },
        exercise: {
          type: "tap-one",
          correctSquares: ["e4"],
          move: {
            from: "e2"
          },
          successLine: "You found the long first move.",
          hintLine: "Look two squares ahead."
        },
        rescue: {
          firstRetry: "Try the farther square in front.",
          secondRetry: "The long step is glowing now.",
          revealLine: "That farther square is the big first move."
        }
      },
      {
        id: "pawn-capture-lesson",
        mode: "lesson",
        text: "Pawns capture on a slant.",
        prompt: "A pawn reaches the diagonal sparkle when it captures.",
        board: {
          pieces: [{ square: "e2", kind: "pawn" }],
          goals: [
            { square: "d3", kind: "capture" },
            { square: "f3", kind: "capture" }
          ],
          highlights: ["d3", "f3"]
        }
      },
      {
        id: "pawn-capture",
        mode: "exercise",
        text: "Tap a square where the pawn can capture.",
        prompt: "The pawn captures on either slanted sparkle.",
        board: {
          pieces: [{ square: "e2", kind: "pawn" }],
          goals: [
            { square: "d3", kind: "capture" },
            { square: "f3", kind: "capture" }
          ],
          highlights: []
        },
        exercise: {
          type: "tap-one",
          correctSquares: ["d3", "f3"],
          move: {
            from: "e2"
          },
          successLine: "That slanted square is a capture move.",
          hintLine: "Look one square forward and to the side."
        },
        rescue: {
          firstRetry: "Try a diagonal square this time.",
          secondRetry: "The capture squares are glowing now.",
          revealLine: "Those slanted squares are capture squares."
        }
      },
      {
        id: "pawn-finish",
        mode: "lesson",
        text: "Your pawn lesson is shining bright.",
        prompt: "You just learned three pawn moves.",
        board: {
          pieces: [{ square: "e2", kind: "pawn" }],
          highlights: ["e3", "e4", "d3", "f3"]
        },
        completeChapter: true
      }
    ]
  },
  {
    id: "king",
    title: "Meet the King",
    chapterNumber: 3,
    description: "Learn that the king takes one careful step at a time.",
    rewardLine: "A brave glow joins the night sky.",
    steps: [
      {
        id: "king-hello",
        mode: "lesson",
        text: "This is the king. The king moves one square.",
        prompt: "The king takes small, careful steps.",
        board: {
          pieces: [{ square: "e4", kind: "king" }],
          highlights: kingRing
        }
      },
      {
        id: "king-nearby",
        mode: "exercise",
        text: "Tap a square next to the king.",
        prompt: "Any touching square is fine.",
        board: {
          pieces: [{ square: "e4", kind: "king" }],
          highlights: ["e4"]
        },
        exercise: {
          type: "tap-one",
          correctSquares: kingRing,
          move: {
            from: "e4"
          },
          successLine: "Lovely. The king moved one square.",
          hintLine: "The king only goes one square."
        },
        rescue: {
          firstRetry: "Try one square touching the king.",
          secondRetry: "The nearby squares are glowing now.",
          revealLine: "Those touching squares are all king moves."
        }
      },
      {
        id: "king-diagonal",
        mode: "lesson",
        text: "The king may go straight or diagonal.",
        prompt: "The king can step in every direction, but only one square.",
        board: {
          pieces: [{ square: "d5", kind: "king" }],
          highlights: ["c4", "d4", "e4", "c5", "e5", "c6", "d6", "e6"]
        }
      },
      {
        id: "king-up",
        mode: "exercise",
        text: "Tap the square above the king.",
        prompt: "One square up is the move.",
        board: {
          pieces: [{ square: "d5", kind: "king" }],
          highlights: ["d5"]
        },
        exercise: {
          type: "tap-one",
          correctSquares: ["d6"],
          move: {
            from: "d5"
          },
          successLine: "Yes. The king stepped up one square.",
          hintLine: "Look right above the king."
        },
        rescue: {
          firstRetry: "Try the square just above.",
          secondRetry: "The upward square is glowing now.",
          revealLine: "That top square is the king move."
        }
      },
      {
        id: "king-finish",
        mode: "lesson",
        text: "Now you know the king's gentle steps.",
        prompt: "Small steps can still be very important.",
        board: {
          pieces: [{ square: "e4", kind: "king" }],
          highlights: kingRing
        },
        completeChapter: true
      }
    ]
  },
  {
    id: "rook",
    title: "Meet the Rook",
    chapterNumber: 4,
    description: "See how the rook slides in straight lines.",
    rewardLine: "A bold path lights up for your teacher.",
    steps: [
      {
        id: "rook-hello",
        mode: "lesson",
        text: "This is a rook. Rooks slide straight.",
        prompt: "Rooks do not wiggle. They go straight.",
        board: {
          pieces: [{ square: "d4", kind: "rook" }],
          highlights: [...rookUpMoves, ...rookSideMoves]
        }
      },
      {
        id: "rook-up",
        mode: "exercise",
        text: "Tap a square above the rook.",
        prompt: "Any straight square above is good.",
        board: {
          pieces: [{ square: "d4", kind: "rook" }],
          highlights: ["d4"]
        },
        exercise: {
          type: "tap-one",
          correctSquares: rookUpMoves,
          move: {
            from: "d4"
          },
          successLine: "Great. The rook slid straight up.",
          hintLine: "Look straight above the rook."
        },
        rescue: {
          firstRetry: "Try a square in the same file.",
          secondRetry: "The upward path is glowing now.",
          revealLine: "Those straight squares above are rook moves."
        }
      },
      {
        id: "rook-sideways-lesson",
        mode: "lesson",
        text: "Rooks also slide left and right.",
        prompt: "The rook can travel across a whole row.",
        board: {
          pieces: [{ square: "d4", kind: "rook" }],
          highlights: rookSideMoves
        }
      },
      {
        id: "rook-sideways",
        mode: "exercise",
        text: "Tap a sideways rook move.",
        prompt: "Pick any square across the row.",
        board: {
          pieces: [{ square: "d4", kind: "rook" }],
          highlights: ["d4"]
        },
        exercise: {
          type: "tap-one",
          correctSquares: rookSideMoves,
          move: {
            from: "d4"
          },
          successLine: "Yes. The rook slid across the row.",
          hintLine: "Stay on the same row."
        },
        rescue: {
          firstRetry: "Try left or right this time.",
          secondRetry: "The sideways path is glowing now.",
          revealLine: "Those row squares are rook moves."
        }
      },
      {
        id: "rook-finish",
        mode: "lesson",
        text: "Now you know how a rook slides.",
        prompt: "Straight lines are the rook's special trick.",
        board: {
          pieces: [{ square: "d4", kind: "rook" }],
          highlights: [...rookUpMoves, ...rookSideMoves]
        },
        completeChapter: true
      }
    ]
  }
];
