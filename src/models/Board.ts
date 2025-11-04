import type { BoardConfig, Coordinate, PlayerId } from '../types/game';
import { BOARD_ROWS } from '../types/game';
import { Cell } from './Cell';

export class Board {
    private cells: Cell[][];
    private readonly config: BoardConfig;

    constructor(config: BoardConfig = { rows: BOARD_ROWS, cols: 7 }) {
        this.config = config;
        this.cells = this.createEmptyBoard();
    }

    getConfig(): BoardConfig {
        return { ...this.config };
    }

    private createEmptyBoard(): Cell[][] {
        return Array(this.config.rows)
            .fill(null)
            .map((_, row) =>
                Array(this.config.cols)
                    .fill(null)
                    .map((_, col) => new Cell(row, col))
            );
    }

    getCell(row: number, col: number): Cell | null {
        return this.isValidCoordinate(row, col) ? this.cells[row][col] : null;
    }

    isValidCoordinate(row: number, col: number): boolean {
        return row >= 0 && row < this.config.rows && col >= 0 && col < this.config.cols;
    }

    isValidColumn(column: number): boolean {
        return column >= 0 && column < this.config.cols;
    }

    findLowestEmptyRow(column: number): number {
        if (!this.isValidColumn(column)) {
            return -1;
        }

        for (let row = this.config.rows - 1; row >= 0; row--) {
            if (this.cells[row][column].isEmpty()) {
                return row;
            }
        }
        return -1;
    }

    placePiece(column: number, player: PlayerId): boolean {
        const row = this.findLowestEmptyRow(column);
        if (row === -1) {
            return false;
        }

        this.cells[row][column].setOwner(player);
        return true;
    }

    isColumnFull(column: number): boolean {
        return this.findLowestEmptyRow(column) === -1;
    }

    getPlayerCoordinates(player: PlayerId): Coordinate[] {
        const coordinates: Coordinate[] = [];

        for (let row = 0; row < this.config.rows; row++) {
            for (let col = 0; col < this.config.cols; col++) {
                if (this.cells[row][col].isOwner(player)) {
                    coordinates.push([row, col]);
                }
            }
        }

        return coordinates;
    }

    reset(): void {
        this.cells = this.createEmptyBoard();
    }
}
