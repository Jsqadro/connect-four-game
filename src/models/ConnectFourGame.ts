import type { BoardConfig, GameState, PlayerId } from '../types/game';
import { BOARD_ROWS, DEFAULT_BOARD_COLS } from '../types/game';
import { getPlayerForMoveCount } from '../utils/player';
import { validator } from '../utils/validator';
import { Board } from './Board';

export class ConnectFourGame {
    private board: Board;
    private moves: number[];
    private cachedState: GameState | null = null;
    private lastMoveCount: number = -1;
    private config: BoardConfig;

    constructor(config: BoardConfig = { rows: BOARD_ROWS, cols: DEFAULT_BOARD_COLS }) {
        this.config = { ...config };
        this.board = new Board(this.config);
        this.moves = [];
        this.cachedState = this.createInitialState();
    }

    getConfig(): BoardConfig {
        return { ...this.config };
    }

    private createInitialState(): GameState {
        return {
            player_1: [],
            player_2: [],
            board_state: 'waiting',
        };
    }

    getCurrentPlayer(): PlayerId {
        return getPlayerForMoveCount(this.moves.length);
    }

    getMoves(): number[] {
        return [...this.moves];
    }

    getCurrentState(): GameState {
        if (this.cachedState && this.lastMoveCount === this.moves.length) {
            return this.cachedState;
        }

        const validatorResult = validator(this.moves, this.config);
        const currentStep = this.moves.length;
        const newState = validatorResult[`step_${currentStep}`] || validatorResult.step_0;

        this.cachedState = newState;
        this.lastMoveCount = this.moves.length;

        return newState;
    }

    private isGameActive(): boolean {
        const currentState = this.getCurrentState();
        return currentState.board_state === 'waiting' || currentState.board_state === 'pending';
    }

    private canPlaceInColumn(column: number): boolean {
        return this.board.isValidColumn(column) && !this.board.isColumnFull(column);
    }

    makeMove(column: number): boolean {
        if (!this.isGameActive() || !this.canPlaceInColumn(column)) {
            return false;
        }

        const player = getPlayerForMoveCount(this.moves.length);
        this.moves.push(column);
        this.board.placePiece(column, player);

        this.cachedState = null;
        this.lastMoveCount = -1;

        return true;
    }

    canMakeMove(column: number): boolean {
        return this.isGameActive() && this.canPlaceInColumn(column);
    }

    reset(config?: BoardConfig): void {
        if (config) {
            this.config = { ...config };
        }
        this.board = new Board(this.config);
        this.moves = [];
        this.cachedState = this.createInitialState();
        this.lastMoveCount = 0;
    }

    getMoveCount(): number {
        return this.moves.length;
    }

    isGameOver(): boolean {
        const state = this.getCurrentState();
        return state.board_state === 'win' || state.board_state === 'draw';
    }
}
