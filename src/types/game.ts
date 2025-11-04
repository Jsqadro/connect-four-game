export type Coordinate = [number, number];

export type PlayerId = 'player_1' | 'player_2';

export type BoardState = 'waiting' | 'pending' | 'win' | 'draw';

export interface Winner {
    who: PlayerId;
    positions: Coordinate[];
}

export interface GameState {
    player_1: Coordinate[];
    player_2: Coordinate[];
    board_state: BoardState;
    winner?: Winner;
}

export interface ValidatorResult {
    [key: `step_${number}`]: GameState;
}

export const BOARD_ROWS = 6;
export const DEFAULT_BOARD_COLS = 7;
export const MIN_BOARD_ROWS = 4;
export const MAX_BOARD_ROWS = 10;
export const MIN_BOARD_COLS = 4;
export const MAX_BOARD_COLS = 12;
export const WIN_LENGTH = 4;
export const MIN_WIN_LENGTH = 3;
export const MAX_WIN_LENGTH = 10;

export interface BoardConfig {
    rows: number;
    cols: number;
    winLength?: number;
}

export const getDefaultWinLength = (config: BoardConfig): number => {
    return config.winLength || WIN_LENGTH;
};

export const getMaxWinLength = (config: BoardConfig): number => {
    return Math.min(config.rows, config.cols);
};

export const getMaxMoves = (config: BoardConfig): number => config.rows * config.cols;

export const ANIMATION_DURATION = 600;

export type GameMode = 'pvp' | 'pvai';

export type AIDifficulty = 'easy' | 'medium' | 'hard';

export interface GameConfig extends BoardConfig {
    mode?: GameMode;
    aiDifficulty?: AIDifficulty;
}
