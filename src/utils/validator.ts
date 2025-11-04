import type { BoardConfig, Coordinate, GameState, PlayerId, ValidatorResult } from '../types/game';
import { BOARD_ROWS, getDefaultWinLength, getMaxMoves } from '../types/game';

function isValidColumn(column: number, cols: number): boolean {
    return column >= 0 && column < cols;
}

function findLowestEmptyRow(board: (PlayerId | null)[][], column: number, cols: number): number {
    if (!isValidColumn(column, cols)) {
        return -1;
    }

    for (let row = board.length - 1; row >= 0; row--) {
        if (board[row][column] === null) {
            return row;
        }
    }
    return -1;
}

function updatePlayerCoordinates(
    player: PlayerId,
    player1Coords: Coordinate[],
    player2Coords: Coordinate[],
    row: number,
    col: number
): void {
    const targetCoords = player === 'player_1' ? player1Coords : player2Coords;
    targetCoords.push([row, col]);
}

function checkGameState(
    player1Coords: Coordinate[],
    player2Coords: Coordinate[],
    currentPlayer: PlayerId,
    totalMoves: number,
    maxMoves: number,
    winLength: number
): {
    board_state: 'pending' | 'win' | 'draw';
    winner?: { who: PlayerId; positions: Coordinate[] };
} {
    const currentPlayerCoords = currentPlayer === 'player_1' ? player1Coords : player2Coords;

    const winResult = checkWinAroundNewPiece(
        currentPlayerCoords,
        currentPlayerCoords[currentPlayerCoords.length - 1],
        winLength
    );

    if (winResult) {
        return {
            board_state: 'win',
            winner: {
                who: currentPlayer,
                positions: winResult,
            },
        };
    }

    if (totalMoves === maxMoves) {
        return { board_state: 'draw' };
    }

    return { board_state: 'pending' };
}

export const DIRECTIONS: [number, number][] = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
];

function checkWinAroundNewPiece(
    coordinates: Coordinate[],
    newPiece: Coordinate,
    winLength: number
): Coordinate[] | null {
    for (const [rowDelta, colDelta] of DIRECTIONS) {
        const line = checkDirection(coordinates, newPiece, rowDelta, colDelta, winLength);
        if (line.length === winLength) {
            return line;
        }
    }

    return null;
}

function createCoordSet(coordinates: Coordinate[]): Set<string> {
    return new Set(coordinates.map(coord => `${coord[0]},${coord[1]}`));
}

function moveCoordinate(coord: Coordinate, rowDelta: number, colDelta: number): Coordinate {
    return [coord[0] + rowDelta, coord[1] + colDelta];
}

function checkDirection(
    coordinates: Coordinate[],
    start: Coordinate,
    rowDelta: number,
    colDelta: number,
    winLength: number
): Coordinate[] {
    const coordSet = createCoordSet(coordinates);
    const line: Coordinate[] = [start];

    let current = moveCoordinate(start, rowDelta, colDelta);
    while (coordSet.has(`${current[0]},${current[1]}`)) {
        line.push(current);
        current = moveCoordinate(current, rowDelta, colDelta);
    }

    current = moveCoordinate(start, -rowDelta, -colDelta);
    while (coordSet.has(`${current[0]},${current[1]}`)) {
        line.unshift(current);
        current = moveCoordinate(current, -rowDelta, -colDelta);
    }

    return line.length >= winLength ? line.slice(0, winLength) : [];
}

export function getLineLength(
    coordinates: Coordinate[],
    start: Coordinate,
    rowDelta: number,
    colDelta: number
): number {
    const coordSet = createCoordSet(coordinates);
    let length = 1;

    let current = moveCoordinate(start, rowDelta, colDelta);
    while (coordSet.has(`${current[0]},${current[1]}`)) {
        length++;
        current = moveCoordinate(current, rowDelta, colDelta);
    }

    current = moveCoordinate(start, -rowDelta, -colDelta);
    while (coordSet.has(`${current[0]},${current[1]}`)) {
        length++;
        current = moveCoordinate(current, -rowDelta, -colDelta);
    }

    return length;
}

export function getCurrentGameState(moves: number[], config: BoardConfig): GameState {
    const validatorResult = validator(moves, config);
    const currentStep = moves.length;
    return validatorResult[`step_${currentStep}`] || validatorResult.step_0;
}

export function validator(
    moves: number[],
    config: BoardConfig = { rows: BOARD_ROWS, cols: 7 }
): ValidatorResult {
    const result: ValidatorResult = {};
    const maxMoves = getMaxMoves(config);
    const winLength = getDefaultWinLength(config);

    result.step_0 = {
        player_1: [],
        player_2: [],
        board_state: 'waiting',
    };

    if (moves.length === 0) {
        return result;
    }

    const board: (PlayerId | null)[][] = Array(config.rows)
        .fill(null)
        .map(() => Array(config.cols).fill(null));

    const player1Coords: Coordinate[] = [];
    const player2Coords: Coordinate[] = [];
    let totalMoves = 0;

    for (let i = 0; i < moves.length; i++) {
        const column = moves[i];
        const player: PlayerId = i % 2 === 0 ? 'player_1' : 'player_2';

        const row = findLowestEmptyRow(board, column, config.cols);

        if (row !== -1) {
            board[row][column] = player;
            totalMoves++;

            updatePlayerCoordinates(player, player1Coords, player2Coords, row, column);

            const gameState = checkGameState(
                player1Coords,
                player2Coords,
                player,
                totalMoves,
                maxMoves,
                winLength
            );

            result[`step_${i + 1}`] = {
                player_1: [...player1Coords],
                player_2: [...player2Coords],
                board_state: gameState.board_state,
                winner: gameState.winner,
            };

            if (gameState.board_state === 'win' || gameState.board_state === 'draw') {
                break;
            }
        }
    }

    return result;
}
