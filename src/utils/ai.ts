import type { AIDifficulty, BoardConfig, GameState, PlayerId } from '../types/game';
import { getDefaultWinLength } from '../types/game';
import { getPlayerForMoveCount } from './player';
import { DIRECTIONS, getCurrentGameState, getLineLength } from './validator';

interface MinimaxResult {
    score: number;
    column: number | null;
}

const stateCache = new Map<string, GameState>();

function getCachedState(moves: number[], config: BoardConfig): GameState {
    const key = moves.join(',');
    if (stateCache.has(key)) {
        return stateCache.get(key)!;
    }

    const state = getCurrentGameState(moves, config);
    if (stateCache.size > 50) stateCache.clear();
    stateCache.set(key, state);
    return state;
}

function evaluatePosition(
    state: GameState,
    aiPlayer: PlayerId,
    winLength: number,
    config: BoardConfig
): number {
    if (state.board_state === 'win') {
        return state.winner?.who === aiPlayer ? 10000 : -10000;
    }
    if (state.board_state === 'draw') return 0;

    const opponent: PlayerId = aiPlayer === 'player_1' ? 'player_2' : 'player_1';
    const aiCoords = state[aiPlayer];
    const oppCoords = state[opponent];

    let score = 0;
    const centerCol = Math.floor(config.cols / 2);

    for (const coord of aiCoords) {
        if (Math.abs(coord[1] - centerCol) <= 1) score += 5;
        for (const [r, c] of DIRECTIONS) {
            const len = getLineLength(aiCoords, coord, r, c);
            if (len >= winLength) score += 100;
            else if (len === winLength - 1) score += 10;
        }
    }

    for (const coord of oppCoords) {
        if (Math.abs(coord[1] - centerCol) <= 1) score -= 5;
        for (const [r, c] of DIRECTIONS) {
            const len = getLineLength(oppCoords, coord, r, c);
            if (len >= winLength) score -= 100;
            else if (len === winLength - 1) score -= 10;
        }
    }

    return score;
}

function getValidMoves(state: GameState, config: BoardConfig): number[] {
    if (state.board_state !== 'waiting' && state.board_state !== 'pending') return [];

    const counts = new Array(config.cols).fill(0);
    [...state.player_1, ...state.player_2].forEach(coord => counts[coord[1]]++);

    return counts.map((count, col) => (count < config.rows ? col : -1)).filter(col => col !== -1);
}

function scoreMove(move: number, state: GameState, config: BoardConfig): number {
    const centerCol = Math.floor(config.cols / 2);
    let score = -Math.abs(move - centerCol) * 10;

    const counts = new Array(config.cols).fill(0);
    [...state.player_1, ...state.player_2].forEach(coord => counts[coord[1]]++);
    const row = config.rows - 1 - counts[move];

    if (row < 0) return -1000;

    const moveCount = state.player_1.length + state.player_2.length;
    const player = getPlayerForMoveCount(moveCount);
    const coords = state[player];
    const newCoord: [number, number] = [row, move];

    for (const [r, c] of DIRECTIONS) {
        const len = getLineLength(coords, newCoord, r, c);
        if (len >= 3) score += 100;
        else if (len >= 2) score += 10;
    }

    return score;
}

function minimax(
    moves: number[],
    config: BoardConfig,
    depth: number,
    alpha: number,
    beta: number,
    maximizing: boolean,
    aiPlayer: PlayerId,
    winLength: number
): MinimaxResult {
    const state = getCachedState(moves, config);

    if (depth === 0 || state.board_state === 'win' || state.board_state === 'draw') {
        return { score: evaluatePosition(state, aiPlayer, winLength, config), column: null };
    }

    const validMoves = getValidMoves(state, config);
    if (validMoves.length === 0) {
        return { score: evaluatePosition(state, aiPlayer, winLength, config), column: null };
    }

    const orderedMoves = validMoves.sort((a, b) => scoreMove(b, state, config) - scoreMove(a, state, config));

    let bestScore = maximizing ? -Infinity : Infinity;
    let bestCol = orderedMoves[0];

    for (const col of orderedMoves) {
        const result = minimax(
            [...moves, col],
            config,
            depth - 1,
            alpha,
            beta,
            !maximizing,
            aiPlayer,
            winLength
        );

        if (maximizing) {
            if (result.score > bestScore) {
                bestScore = result.score;
                bestCol = col;
            }
            alpha = Math.max(alpha, result.score);
        } else {
            if (result.score < bestScore) {
                bestScore = result.score;
                bestCol = col;
            }
            beta = Math.min(beta, result.score);
        }

        if (beta <= alpha) break;
    }

    return { score: bestScore, column: bestCol };
}

function getDepth(difficulty: AIDifficulty, boardSize: number): number {
    const depths = { easy: 2, medium: 4, hard: 6 };
    let depth = depths[difficulty];
    if (boardSize > 50) depth = Math.max(2, depth - 1);
    if (boardSize > 80) depth = Math.max(2, depth - 1);
    return depth;
}

export function getAIMove(
    moves: number[],
    config: BoardConfig,
    aiPlayer: PlayerId,
    difficulty: AIDifficulty = 'medium'
): number {
    stateCache.clear();
    const state = getCachedState(moves, config);
    const validMoves = getValidMoves(state, config);

    if (validMoves.length === 0) return 0;
    if (validMoves.length === 1) return validMoves[0];

    const depth = getDepth(difficulty, config.rows * config.cols);
    const maximizing = getPlayerForMoveCount(moves.length) === aiPlayer;
    const result = minimax(
        moves,
        config,
        depth,
        -Infinity,
        Infinity,
        maximizing,
        aiPlayer,
        getDefaultWinLength(config)
    );

    return result.column ?? validMoves[Math.floor(Math.random() * validMoves.length)];
}
