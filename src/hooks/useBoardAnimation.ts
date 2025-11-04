import { useLayoutEffect, useRef, useState } from 'react';
import type { Coordinate, GameState, PlayerId, Winner } from '../types/game';
import { ANIMATION_DURATION } from '../types/game';
import { getLastPlayer } from '../utils/player';

interface UseBoardAnimationReturn {
    animatingCell: Coordinate | null;
    showWinningAnimation: boolean;
}

export function useBoardAnimation(gameState: GameState): UseBoardAnimationReturn {
    const [animatingCell, setAnimatingCell] = useState<Coordinate | null>(null);
    const [prevTotalChips, setPrevTotalChips] = useState(0);
    const [showWinningAnimation, setShowWinningAnimation] = useState(false);
    const animationTimerRef = useRef<number | null>(null);
    const prevWinnerRef = useRef<Winner | undefined>(undefined);

    const totalChips = gameState.player_1.length + gameState.player_2.length;

    // Анимация падения фишки
    useLayoutEffect(() => {
        if (totalChips > prevTotalChips && totalChips > 0) {
            const lastPlayer: PlayerId = getLastPlayer(totalChips);
            const lastPlayerCoords = lastPlayer === 'player_1' ? gameState.player_1 : gameState.player_2;
            const lastCoord = lastPlayerCoords[lastPlayerCoords.length - 1];

            setAnimatingCell(lastCoord);

            if (animationTimerRef.current !== null) {
                clearTimeout(animationTimerRef.current);
            }

            const timerId = window.setTimeout(() => {
                setAnimatingCell(null);
                animationTimerRef.current = null;
            }, ANIMATION_DURATION);

            animationTimerRef.current = timerId;
            setPrevTotalChips(totalChips);

            return () => {
                clearTimeout(timerId);
            };
        } else if (totalChips === 0) {
            if (animationTimerRef.current !== null) {
                clearTimeout(animationTimerRef.current);
                animationTimerRef.current = null;
            }
            setPrevTotalChips(0);
            setAnimatingCell(null);
            setShowWinningAnimation(false);
        }
    }, [totalChips, prevTotalChips, gameState.player_1, gameState.player_2]);

    // Анимация победы
    useLayoutEffect(() => {
        if (gameState.winner && !prevWinnerRef.current) {
            prevWinnerRef.current = gameState.winner;
            setTimeout(() => {
                setShowWinningAnimation(true);
            }, ANIMATION_DURATION);
        }

        if (!gameState.winner) {
            prevWinnerRef.current = undefined;
            setShowWinningAnimation(false);
        }
    }, [gameState.winner]);

    return { animatingCell, showWinningAnimation };
}
