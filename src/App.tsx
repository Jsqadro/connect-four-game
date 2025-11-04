import { useCallback, useEffect, useState } from 'react';
import './App.css';
import { Board, Confetti, GameSettings } from './components';
import { useConnectFour, useGameStatus } from './hooks';
import type { GameConfig } from './types/game';
import { BOARD_ROWS, DEFAULT_BOARD_COLS, WIN_LENGTH } from './types/game';
import { getAIMove } from './utils/ai';

const App = () => {
    const defaultConfig: GameConfig = {
        rows: BOARD_ROWS,
        cols: DEFAULT_BOARD_COLS,
        winLength: WIN_LENGTH,
        mode: 'pvp',
    };
    const [initialConfig, setInitialConfig] = useState<GameConfig>(defaultConfig);
    const [showSettings, setShowSettings] = useState(false);
    const [isAiThinking, setIsAiThinking] = useState(false);

    const { currentState, currentPlayer, makeMove, resetGame, canMove, config, moves } =
        useConnectFour(initialConfig);

    const { statusMessage, showResetButton, moveCount } = useGameStatus(
        currentState.board_state,
        currentState.winner,
        currentPlayer,
        currentState.player_1.length,
        currentState.player_2.length,
        initialConfig.mode || 'pvp'
    );

    const canOpenSettings =
        (currentState.player_1.length === 0 && currentState.player_2.length === 0) ||
        currentState.board_state === 'win' ||
        currentState.board_state === 'draw';

    const handleSaveSettings = useCallback(
        (config: GameConfig) => {
            const isGameFinished = currentState.board_state === 'win' || currentState.board_state === 'draw';
            setInitialConfig(config);
            setShowSettings(false);
            if (isGameFinished) {
                resetGame(config);
            }
        },
        [currentState.board_state, resetGame]
    );

    const handleReset = () => {
        resetGame();
    };

    const handleColumnClick = (column: number) => {
        if (isAiThinking) return;
        const success = makeMove(column);
        if (!success) return;

        if (initialConfig.mode === 'pvai') {
            setTimeout(() => {
                makeAiMove();
            }, 100);
        }
    };

    const makeAiMove = useCallback(() => {
        if (isAiThinking) return;
        if (initialConfig.mode !== 'pvai') return;

        if (currentState.board_state !== 'pending' && currentState.board_state !== 'waiting') return;
        if (currentPlayer !== 'player_2') return;

        setIsAiThinking(true);
        setTimeout(() => {
            const aiMove = getAIMove(moves, config, 'player_2', initialConfig.aiDifficulty || 'medium');
            makeMove(aiMove);
            setIsAiThinking(false);
        }, 300);
    }, [
        initialConfig.mode,
        initialConfig.aiDifficulty,
        moves,
        config,
        makeMove,
        isAiThinking,
        currentState.board_state,
        currentPlayer,
    ]);

    useEffect(() => {
        if (initialConfig.mode !== 'pvai' || isAiThinking) return;
        if (currentState.board_state !== 'pending') return;
        if (currentPlayer !== 'player_2') return;

        makeAiMove();
    }, [currentState.board_state, currentPlayer, initialConfig.mode, isAiThinking, makeAiMove]);

    const handleOpenSettings = () => {
        if (canOpenSettings) {
            setShowSettings(true);
        }
    };

    const handleCloseSettings = () => {
        setShowSettings(false);
    };

    return (
        <div className='app'>
            <Confetti active={currentState.board_state === 'win'} />

            <div className='status__section'>
                <div className='status__message'>{isAiThinking ? 'AI думает...' : statusMessage}</div>

                <div className='status__actions'>
                    {canOpenSettings && (
                        <button className='button button--settings' onClick={handleOpenSettings}>
                            Настройки
                        </button>
                    )}
                    {showResetButton && (
                        <button className='button button--reset' onClick={handleReset}>
                            Новая игра
                        </button>
                    )}
                </div>
            </div>

            {showSettings && (
                <GameSettings
                    onSave={handleSaveSettings}
                    onCancel={handleCloseSettings}
                    initialConfig={initialConfig}
                />
            )}

            <Board
                gameState={currentState}
                onColumnClick={handleColumnClick}
                canMove={canMove}
                config={config}
            />

            <div className='game-info'>
                <div className='game-info__move-counter'>
                    <span className='move-counter__label'>Ходов:</span>
                    <span className='move-counter__count'>{moveCount}</span>
                </div>
                <div className='game-info__player-indicator'>
                    <div className='player-chip player-chip--player-1'>Т</div>
                    <span>Игрок 1</span>
                </div>
                <div className='game-info__player-indicator'>
                    <div className='player-chip player-chip--player-2'>Т</div>
                    <span>{initialConfig.mode === 'pvai' ? 'AI' : 'Игрок 2'}</span>
                </div>
            </div>
        </div>
    );
};

export default App;
