import type { PlayerId } from '../types/game';

export function getPlayerForMoveCount(moveCount: number): PlayerId {
    return moveCount % 2 === 0 ? 'player_1' : 'player_2';
}

export function getLastPlayer(moveCount: number): PlayerId {
    return moveCount % 2 === 1 ? 'player_1' : 'player_2';
}
