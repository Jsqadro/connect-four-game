import { useMemo } from 'react';
import type { GameMode, GameState, PlayerId } from '../types/game';

interface UseGameStatusReturn {
    statusMessage: string;
    showResetButton: boolean;
    moveCount: number;
}

export function useGameStatus(
    boardState: GameState['board_state'],
    winner: GameState['winner'],
    currentPlayer: PlayerId,
    player1Count: number,
    player2Count: number,
    gameMode: GameMode = 'pvp'
): UseGameStatusReturn {
    const moveCount = player1Count + player2Count;

    const statusMessage = useMemo(() => {
        if (boardState === 'waiting') {
            return 'Ходит: Игрок 1 (Фиолетовый)';
        }

        if (boardState === 'win' && winner) {
            if (winner.who === 'player_1') {
                return 'Игрок 1 победил!';
            }
            return gameMode === 'pvai' ? 'AI победил!' : 'Игрок 2 победил!';
        }

        if (boardState === 'draw') {
            return 'Ничья!';
        }

        if (currentPlayer === 'player_1') {
            return 'Ходит: Игрок 1 (Фиолетовый)';
        }

        return gameMode === 'pvai' ? 'Ходит: AI' : 'Ходит: Игрок 2 (Белый)';
    }, [boardState, winner, currentPlayer, gameMode]);

    const showResetButton = useMemo(() => boardState !== 'waiting', [boardState]);

    return { statusMessage, showResetButton, moveCount };
}
