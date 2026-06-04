import random

import heapq

def get_candidates(board, row, col):
    nums = set(range(1, 10))
    # Row and Column check
    for i in range(9):
        nums.discard(board[row][i])
        nums.discard(board[i][col])
    # Box check
    start_row, start_col = 3*(row//3), 3*(col//3)
    for r in range(start_row, start_row+3):
        for c in range(start_col, start_col+3):
            nums.discard(board[r][c])
    return list(nums)

def get_mrv_cell(board):
    best_cell = None
    min_candidates = 10

    
    best_candidates = []
    
    for r in range(9):
        for c in range(9):
            if board[r][c] == 0:
                candidates = get_candidates(board, r, c)
                if not candidates: return (r, c), [] # Dead end
                if len(candidates) < min_candidates:
                    min_candidates = len(candidates)
                    best_cell = (r, c)
                    best_candidates = candidates
    return best_cell, best_candidates

def heuristic(board):
    h = 0
    empty_count = 0
    for r in range(9):
        for c in range(9):
            if board[r][c] == 0:
                empty_count += 1
                h += len(get_candidates(board, r, c))
    return empty_count, h

def fill_board_astar(board):
    # For generation, we want a random solution. 
    # A* will prioritize the most constrained paths.
    # pq stores (priority, board_as_tuple)
    start_empty, start_h = heuristic(board)
    pq = [(start_empty, start_h, random.random(), [row[:] for row in board])]
    
    while pq:
        empty, h_val, _, current_board = heapq.heappop(pq)
        
        if empty == 0:
            for r in range(9):
                for c in range(9):
                    board[r][c] = current_board[r][c]
            return True
            
        cell, candidates = get_mrv_cell(current_board)
        if cell is None or not candidates:
            continue
            
        random.shuffle(candidates)
        for num in candidates:
            new_board = [row[:] for row in current_board]
            new_board[cell[0]][cell[1]] = num
            new_empty, new_h = heuristic(new_board)
            heapq.heappush(pq, (new_empty, new_h, random.random(), new_board))
            
    return False

def fill_board(board):
    return fill_board_astar(board)

def generate_solution():
    board = [[0]*9 for _ in range(9)]
    fill_board(board)
    return board

def remove_numbers(board, difficulty):
    blanks = {
        "very easy": 30,
        "easy": 40,
        "medium": 50,
        "hard": 60,
        "master": 65
    }
    puzzle = [row[:] for row in board]
    cells = [(r, c) for r in range(9) for c in range(9)]
    random.shuffle(cells)
    for i in range(blanks[difficulty]):
        r, c = cells[i]
        puzzle[r][c] = 0
    return puzzle

def display_board(board):
    print("+-------+-------+-------+")
    for i in range(9):
        print("|", end=" ")
        for j in range(9):
            val = board[i][j] if board[i][j] != 0 else "."
            print(val, end=" ")
            if (j+1) % 3 == 0:
                print("|", end=" ")
        print()
        if (i+1) % 3 == 0:
            print("+-------+-------+-------+")

def generate_sudoku(difficulty="medium"):
    solution = generate_solution()
    puzzle = remove_numbers(solution, difficulty)
    print(f"\nSudoku Puzzle ({difficulty.title()} Level):\n")
    display_board(puzzle)

# Example usage
generate_sudoku("very easy")
generate_sudoku("master")