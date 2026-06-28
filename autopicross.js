const PICROSS_UNKNOWN = -1;
const PICROSS_EMPTY = 0;
const PICROSS_FILLED = 1;


if (location.hostname === "picrossmultiplayer.de" && location.pathname.startsWith("/game/")) {
    solvePicross()
}


function solvePicross() {
    console.log("Game has loaded in. Reading the picross...")
    readAndSolvePicross()
}

function readAndSolvePicross() {
    // this is the div that holds the table of the main board
    const tableHolder = document.getElementsByClassName("flex flex-col items-center gap-4")  
    const table = tableHolder[0].querySelector("table")
    
    let columnClues = readTableTop(table)
    let body = readTableBody(table)
    let rowClues = body[0]
    let boxes = body[1]

    picross = solvePicrossAlgorithm(rowClues, columnClues)
    
    for (i = 0; i < picross.length; ++i) {
        for (k = 0; k < picross[i].length; ++k) {
            if (picross[i][k] === 1) {
                boxes[i][k].click()
            }
        }
    }
}

function readTableTop(table) {
    let clues = Array.from(table.tHead.rows)[0].getElementsByClassName("flex flex-col justify-end items-center h-full gap-1")
    let vertClues = []
    Array.from(clues).forEach(element => {
        let numberBlocks = element.getElementsByClassName("text-sm block ")
        let columnClues = []
        Array.from(numberBlocks).forEach(block => {
            columnClues.push(parseInt(block.textContent))
        })
        vertClues.push(columnClues)
    });
    return vertClues
}

function readTableBody(table) {
    let rows = Array.from(table.tBodies[0].rows)
    let horizClues = []
    let rowBoxes = []
    Array.from(rows).slice(0).forEach(row => {
        let clues = row.getElementsByClassName("flex justify-end items-center h-full pr-1 gap-2")[0]
        let rowClues = []
        Array.from(clues.getElementsByClassName("text-sm block ")).forEach(block => {
            rowClues.push(parseInt(block.textContent))
        })
        horizClues.push(rowClues)


        let boxes = Array.from(row.children).slice(1) 
        rowBoxes.push(boxes)
    })
    return [horizClues, rowBoxes]
}


function solvePicrossAlgorithm(rowClues, colClues, options = {}) {
  const { requireComplete = true } = options;

  const height = rowClues.length;
  const width = colClues.length;

  const state = Array.from({ length: height }, () =>
    Array(width).fill(PICROSS_UNKNOWN)
  );

  let changed = true;

  while (changed) {
    changed = false;

    // Solve rows
    for (let r = 0; r < height; r++) {
      const currentRow = getRow(state, r);
      const patterns = generateLinePatterns(width, rowClues[r], currentRow);

      if (patterns.length === 0) {
        return null;
      }

      const merged = mergePatterns(patterns);

      for (let c = 0; c < width; c++) {
        if (
          state[r][c] === PICROSS_UNKNOWN &&
          merged[c] !== PICROSS_UNKNOWN
        ) {
          state[r][c] = merged[c];
          changed = true;
        }
      }
    }

    // Solve columns
    for (let c = 0; c < width; c++) {
      const currentCol = getCol(state, c);
      const patterns = generateLinePatterns(height, colClues[c], currentCol);

      if (patterns.length === 0) {
        return null;
      }

      const merged = mergePatterns(patterns);

      for (let r = 0; r < height; r++) {
        if (
          state[r][c] === PICROSS_UNKNOWN &&
          merged[r] !== PICROSS_UNKNOWN
        ) {
          state[r][c] = merged[r];
          changed = true;
        }
      }
    }
  }

  if (requireComplete && hasUnknowns(state)) {
    return null;
  }

  return state;
}

function getRow(board, r) {
  return board[r].slice();
}

function getCol(board, c) {
  return board.map(row => row[c]);
}

function hasUnknowns(board) {
  return board.some(row => row.some(cell => cell === PICROSS_UNKNOWN));
}

function mergePatterns(patterns) {
  if (patterns.length === 0) return [];

  const length = patterns[0].length;
  const merged = Array(length).fill(PICROSS_UNKNOWN);

  for (let i = 0; i < length; i++) {
    const firstValue = patterns[0][i];

    const allSame = patterns.every(pattern => pattern[i] === firstValue);

    if (allSame) {
      merged[i] = firstValue;
    }
  }

  return merged;
}

function normalizeClues(clues) {
  if (!clues || clues.length === 0) return [];

  // Treat [0] as no filled blocks.
  return clues.filter(n => n > 0);
}

function generateLinePatterns(length, rawClues, currentLine) {
  const clues = normalizeClues(rawClues);
  const patterns = [];

  const suffixSums = Array(clues.length + 1).fill(0);

  for (let i = clues.length - 1; i >= 0; i--) {
    suffixSums[i] = suffixSums[i + 1] + clues[i];
  }

  function minSpaceFrom(clueIndex) {
    const remainingBlocks = clues.length - clueIndex;

    if (remainingBlocks <= 0) return 0;

    const filledCells = suffixSums[clueIndex];
    const requiredGaps = remainingBlocks - 1;

    return filledCells + requiredGaps;
  }

  function canPlaceValue(index, value) {
    return (
      currentLine[index] === PICROSS_UNKNOWN ||
      currentLine[index] === value
    );
  }

  function setRange(line, start, end, value) {
    const next = line.slice();

    for (let i = start; i < end; i++) {
      if (!canPlaceValue(i, value)) {
        return null;
      }

      next[i] = value;
    }

    return next;
  }

  function recurse(position, clueIndex, line) {
    // No more filled blocks, so the rest must be empty.
    if (clueIndex === clues.length) {
      const finished = setRange(line, position, length, PICROSS_EMPTY);

      if (finished) {
        patterns.push(finished);
      }

      return;
    }

    const blockSize = clues[clueIndex];
    const isLastBlock = clueIndex === clues.length - 1;

    const requiredAfter = isLastBlock
      ? 0
      : 1 + minSpaceFrom(clueIndex + 1);

    const latestStart = length - blockSize - requiredAfter;

    for (let start = position; start <= latestStart; start++) {
      // Cells before the block must be empty.
      let next = setRange(line, position, start, PICROSS_EMPTY);

      if (!next) continue;

      // The block itself must be filled.
      next = setRange(next, start, start + blockSize, PICROSS_FILLED);

      if (!next) continue;

      const blockEnd = start + blockSize;

      if (isLastBlock) {
        recurse(blockEnd, clueIndex + 1, next);
      } else {
        // There must be at least one empty cell between blocks.
        next = setRange(next, blockEnd, blockEnd + 1, PICROSS_EMPTY);

        if (!next) continue;

        recurse(blockEnd + 1, clueIndex + 1, next);
      }
    }
  }

  const initialLine = Array(length).fill(PICROSS_UNKNOWN);

  recurse(0, 0, initialLine);

  return patterns;
}