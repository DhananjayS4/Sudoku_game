const difficultyBlanks = {
    "very easy": 30,
    "easy": 40,
    "medium": 50,
    "hard": 60,
    "master": 65
};

let currentSolution = [];
let currentPuzzle = [];

class PriorityQueue {
    constructor() {
        this.heap = [];
    }
    push(item) {
        this.heap.push(item);
        this.bubbleUp();
    }
    pop() {
        if (this.size() === 0) return null;
        if (this.size() === 1) return this.heap.pop();
        const top = this.heap[0];
        this.heap[0] = this.heap.pop();
        this.bubbleDown();
        return top;
    }
    size() { return this.heap.length; }
    bubbleUp() {
        let index = this.heap.length - 1;
        while (index > 0) {
            let parentIndex = Math.floor((index - 1) / 2);
            if (this.heap[index].priority >= this.heap[parentIndex].priority) break;
            [this.heap[index], this.heap[parentIndex]] = [this.heap[parentIndex], this.heap[index]];
            index = parentIndex;
        }
    }
    bubbleDown() {
        let index = 0;
        const length = this.heap.length;
        while (true) {
            let left = 2 * index + 1;
            let right = 2 * index + 2;
            let swap = null;
            if (left < length) {
                if (this.heap[left].priority < this.heap[index].priority) swap = left;
            }
            if (right < length) {
                if ((swap === null && this.heap[right].priority < this.heap[index].priority) ||
                    (swap !== null && this.heap[right].priority < this.heap[left].priority)) swap = right;
            }
            if (swap === null) break;
            [this.heap[index], this.heap[swap]] = [this.heap[swap], this.heap[index]];
            index = swap;
        }
    }
}

function getCandidates(board, row, col) {
    let nums = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    for (let i = 0; i < 9; i++) {
        nums.delete(board[row][i]);
        nums.delete(board[i][col]);
    }
    let startRow = Math.floor(row / 3) * 3;
    let startCol = Math.floor(col / 3) * 3;
    for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
            nums.delete(board[startRow + r][startCol + c]);
        }
    }
    return Array.from(nums);
}

function getMRVCell(board) {
    let minCandidates = 10;
    let bestCell = null;
    let candidatesList = [];

    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            if (board[r][c] === 0) {
                let candidates = getCandidates(board, r, c);
                if (candidates.length === 0) return { cell: [r, c], candidates: [] };
                if (candidates.length < minCandidates) {
                    minCandidates = candidates.length;
                    bestCell = [r, c];
                    candidatesList = candidates;
                }
            }
        }
    }
    return { cell: bestCell, candidates: candidatesList };
}

function calculateHeuristic(board) {
    let h = 0;
    let emptyCount = 0;
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            if (board[r][c] === 0) {
                emptyCount++;
                h += getCandidates(board, r, c).length;
            }
        }
    }
    return { emptyCount, h };
}

function isSafe(board, row, col, num) {
    for (let i = 0; i < 9; i++) {
        if (board[row][i] === num || board[i][col] === num) return false;
    }
    let startRow = Math.floor(row / 3) * 3;
    let startCol = Math.floor(col / 3) * 3;
    for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
            if (board[startRow + r][startCol + c] === num) return false;
        }
    }
    return true;
}

function fillBoardAStar(board) {
    let pq = new PriorityQueue();
    let stats = calculateHeuristic(board);
    pq.push({ 
        priority: stats.emptyCount * 10 + stats.h, 
        board: board.map(r => [...r]),
        emptyCount: stats.emptyCount
    });

    let iterations = 0;
    while (pq.size() > 0 && iterations < 2000) {
        iterations++;
        let current = pq.pop();
        if (current.emptyCount === 0) {
            for (let r = 0; r < 9; r++) {
                for (let c = 0; c < 9; c++) board[r][c] = current.board[r][c];
            }
            return true;
        }

        let { cell, candidates } = getMRVCell(current.board);
        if (!cell || candidates.length === 0) continue;

        // Shuffle candidates for variety in board generation
        for (let i = candidates.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
        }

        for (let num of candidates) {
            let nextBoard = current.board.map(r => [...r]);
            nextBoard[cell[0]][cell[1]] = num;
            let nextStats = calculateHeuristic(nextBoard);
            // Tie-break with randomness to avoid deterministic boards
            let randomInfluence = Math.random() * 5;
            pq.push({
                priority: nextStats.emptyCount * 10 + nextStats.h + randomInfluence,
                board: nextBoard,
                emptyCount: nextStats.emptyCount
            });
        }
    }
    return false;
}

function fillBoard(board) {
    return fillBoardAStar(board);
}

function generateSolution() {
    let board = Array(9).fill().map(() => Array(9).fill(0));
    fillBoard(board);
    return board;
}

function removeNumbers(board, difficulty) {
    let puzzle = board.map(row => [...row]);
    let cells = [];
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            cells.push([r, c]);
        }
    }
    
    // Shuffle cells
    for (let i = cells.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [cells[i], cells[j]] = [cells[j], cells[i]];
    }
    
    let blanks = difficultyBlanks[difficulty] || 50;
    for (let i = 0; i < blanks; i++) {
        let [r, c] = cells[i];
        puzzle[r][c] = 0;
    }
    return puzzle;
}

function renderBoard() {
    const boardEl = document.getElementById('sudoku-board');
    boardEl.innerHTML = '';

    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            const cellVal = currentPuzzle[r][c];
            const cellDiv = document.createElement('div');
            cellDiv.className = 'cell';
            
            // Add bold borders for 3x3 grid aesthetics
            if (c % 3 === 2 && c !== 8) cellDiv.style.borderRight = '2px solid #09090b';
            if (r % 3 === 2 && r !== 8) cellDiv.style.borderBottom = '2px solid #09090b';

            if (cellVal !== 0) {
                cellDiv.classList.add('prefilled');
                cellDiv.textContent = cellVal;
            } else {
                const input = document.createElement('input');
                input.type = 'text';
                input.maxLength = 1;
                input.dataset.row = r;
                input.dataset.col = c;
                
                // Allow empty input but validate numbers
                input.addEventListener('input', function(e) {
                    const val = this.value;
                    if (val && !/^[1-9]$/.test(val)) {
                        this.value = '';
                    }
                    validateCell(this);
                });
                
                cellDiv.appendChild(input);
            }
            boardEl.appendChild(cellDiv);
        }
    }
}

function validateCell(inputEl) {
    const parentContainer = inputEl.parentElement;
    parentContainer.classList.remove('error');
    if (!inputEl.value) {
        hideStatus();
        return;
    }
    
    const r = parseInt(inputEl.dataset.row);
    const c = parseInt(inputEl.dataset.col);
    const val = parseInt(inputEl.value);

    // Reconstruct current board state from all inputs
    let state = currentPuzzle.map((row, rowIdx) => row.map((v, colIdx) => {
        if (v !== 0) return v;
        const inEl = document.querySelector(`input[data-row="${rowIdx}"][data-col="${colIdx}"]`);
        return inEl && inEl.value ? parseInt(inEl.value) : 0;
    }));
    
    // Temporarily remove this cell's value from state to check if inserting it is safe
    state[r][c] = 0;
    if (!isSafe(state, r, c, val)) {
        parentContainer.classList.add('error');
    } else {
        hideStatus();
    }
}

function generateNewPuzzle() {
    const difficulty = document.getElementById('difficulty-select').value;
    currentSolution = generateSolution();
    currentPuzzle = removeNumbers(currentSolution, difficulty);
    hideStatus();
    renderBoard();
}

function checkSolution() {
    let state = currentPuzzle.map((row, rowIdx) => row.map((v, colIdx) => {
        if (v !== 0) return v;
        const inEl = document.querySelector(`input[data-row="${rowIdx}"][data-col="${colIdx}"]`);
        return inEl && inEl.value ? parseInt(inEl.value) : 0;
    }));

    // Check if fully filled
    let isComplete = true;
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            if (state[r][c] === 0) isComplete = false;
        }
    }

    if (!isComplete) {
        showStatus('Puzzle is incomplete! Keep going.', 'error');
        return;
    }

    // Check if matches solution exactly
    let isCorrect = true;
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            if (state[r][c] !== currentSolution[r][c]) {
                isCorrect = false;
                const inEl = document.querySelector(`input[data-row="${r}"][data-col="${c}"]`);
                if (inEl) inEl.parentElement.classList.add('error');
            }
        }
    }

    if (isCorrect) {
        showStatus('🎉 Congratulations! You solved the Sudoku!', 'success');
    } else {
        showStatus('Oops! There are some mistakes. Highlighted in red.', 'error');
    }
}

function showStatus(message, type) {
    const statusEl = document.getElementById('status-message');
    statusEl.textContent = message;
    statusEl.className = `status-message ${type}`;
    
    // Animate removal of hidden class via timeout
    setTimeout(() => {
        statusEl.classList.remove('hidden');
    }, 10);
}

function hideStatus() {
    const statusEl = document.getElementById('status-message');
    statusEl.classList.add('hidden');
}

document.getElementById('generate-btn').addEventListener('click', generateNewPuzzle);
document.getElementById('check-btn').addEventListener('click', checkSolution);
document.getElementById('difficulty-select').addEventListener('change', generateNewPuzzle);

// Init
generateNewPuzzle();
