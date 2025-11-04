import type { Coordinate, PlayerId } from '../types/game';

export class Cell {
    private _owner: PlayerId | null = null;
    private readonly _coordinate: Coordinate;

    constructor(row: number, col: number) {
        this._coordinate = [row, col];
    }

    get owner(): PlayerId | null {
        return this._owner;
    }

    get coordinate(): Coordinate {
        return this._coordinate;
    }

    isEmpty(): boolean {
        return this._owner === null;
    }

    setOwner(player: PlayerId): void {
        if (this._owner !== null) {
            throw new Error(`Cell at (${this._coordinate[0]}, ${this._coordinate[1]}) is already occupied`);
        }
        this._owner = player;
    }

    clear(): void {
        this._owner = null;
    }

    isOwner(player: PlayerId): boolean {
        return this._owner === player;
    }
}
