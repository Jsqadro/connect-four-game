import { useCallback, useEffect, useRef, useState } from 'react';
import { ConnectFourGame } from '../models';
import type { BoardConfig, GameConfig, GameState, PlayerId } from '../types/game';
import { BOARD_ROWS, DEFAULT_BOARD_COLS } from '../types/game';

interface UseConnectFourReturn {
    currentState: GameState;
    currentPlayer: PlayerId;
    currentStep: number;
    moves: number[];
    makeMove: (column: number) => boolean;
    resetGame: (config?: BoardConfig) => void;
    canMove: boolean;
    config: BoardConfig;
}

export function useConnectFour(initialConfig?: BoardConfig | GameConfig): UseConnectFourReturn {
    const defaultConfig = { rows: BOARD_ROWS, cols: DEFAULT_BOARD_COLS };
    const [config, setConfig] = useState<BoardConfig>(initialConfig || defaultConfig);
    const gameRef = useRef<ConnectFourGame>(new ConnectFourGame(config));
    const [, setMoveCount] = useState(0);

    useEffect(() => {
        if (initialConfig) {
            setConfig(initialConfig);
            gameRef.current = new ConnectFourGame(initialConfig);
            setMoveCount(0);
        }
    }, [initialConfig]);

    const currentState = gameRef.current.getCurrentState();
    const currentPlayer = gameRef.current.getCurrentPlayer();
    const moves = gameRef.current.getMoves();
    const currentStep = moves.length;

    const canMove = currentState.board_state === 'waiting' || currentState.board_state === 'pending';

    const makeMove = useCallback((column: number): boolean => {
        const success = gameRef.current.makeMove(column);
        if (success) {
            setMoveCount(gameRef.current.getMoveCount());
        }
        return success;
    }, []);

    const resetGame = useCallback(
        (newConfig?: BoardConfig) => {
            const configToUse = newConfig || config;
            if (newConfig) {
                setConfig(newConfig);
            }
            gameRef.current.reset(configToUse);
            setMoveCount(0);
        },
        [config]
    );

    return {
        currentState,
        currentPlayer,
        currentStep,
        moves,
        makeMove,
        resetGame,
        canMove,
        config,
    };
}
