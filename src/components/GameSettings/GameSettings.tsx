import { memo, useEffect, useMemo, useState } from 'react';
import type { AIDifficulty, GameConfig } from '../../types/game';
import {
    BOARD_ROWS,
    DEFAULT_BOARD_COLS,
    MAX_BOARD_COLS,
    MAX_BOARD_ROWS,
    MAX_WIN_LENGTH,
    MIN_BOARD_COLS,
    MIN_BOARD_ROWS,
    MIN_WIN_LENGTH,
    WIN_LENGTH,
    getMaxWinLength,
} from '../../types/game';
import './GameSettings.css';

interface GameSettingsProps {
    onSave: (config: GameConfig) => void;
    onCancel?: () => void;
    initialConfig?: GameConfig;
}

export const GameSettings = memo(({ onSave, onCancel, initialConfig }: GameSettingsProps) => {
    const config = initialConfig || {
        rows: BOARD_ROWS,
        cols: DEFAULT_BOARD_COLS,
        winLength: WIN_LENGTH,
        mode: 'pvp',
        aiDifficulty: 'medium',
    };

    const [cols, setCols] = useState(config.cols);
    const [rows, setRows] = useState(config.rows);
    const [winLength, setWinLength] = useState(config.winLength || WIN_LENGTH);
    const [mode, setMode] = useState<'pvp' | 'pvai'>(config.mode || 'pvp');
    const [aiDifficulty, setAiDifficulty] = useState<AIDifficulty>(config.aiDifficulty || 'medium');

    const maxWinLength = useMemo(() => getMaxWinLength({ rows, cols }), [rows, cols]);
    const currentMaxWinLength = Math.min(maxWinLength, MAX_WIN_LENGTH);

    const adjustedWinLength = winLength > maxWinLength ? maxWinLength : winLength;

    useEffect(() => {
        if (winLength > maxWinLength) {
            setWinLength(maxWinLength);
        }
    }, [rows, cols, maxWinLength, winLength]);

    const handleSave = () => {
        onSave({
            rows,
            cols,
            winLength: adjustedWinLength,
            mode,
            aiDifficulty: mode === 'pvai' ? aiDifficulty : undefined,
        });
    };

    const handleWinLengthChange = (newWinLength: number) => {
        const clamped = Math.min(newWinLength, maxWinLength);
        setWinLength(clamped);
    };

    const isModal = !!onCancel;

    return (
        <div className={isModal ? 'game-settings game-settings--modal' : 'game-settings'}>
            {isModal && <div className='game-settings__overlay' onClick={onCancel} />}
            <div className='game-settings__content'>
                <h2 className='game-settings__title'>Настройки игры</h2>
                <div className='game-settings__field'>
                    <label htmlFor='rows-input' className='game-settings__label'>
                        Количество строк:
                    </label>
                    <div className='game-settings__input-group'>
                        <input
                            id='rows-input'
                            type='range'
                            min={MIN_BOARD_ROWS}
                            max={MAX_BOARD_ROWS}
                            value={rows}
                            onChange={e => setRows(Number(e.target.value))}
                            className='game-settings__slider'
                        />
                        <span className='game-settings__value'>{rows}</span>
                    </div>
                    <div className='game-settings__range-labels'>
                        <span>{MIN_BOARD_ROWS}</span>
                        <span>{MAX_BOARD_ROWS}</span>
                    </div>
                </div>
                <div className='game-settings__field'>
                    <label htmlFor='cols-input' className='game-settings__label'>
                        Количество столбцов:
                    </label>
                    <div className='game-settings__input-group'>
                        <input
                            id='cols-input'
                            type='range'
                            min={MIN_BOARD_COLS}
                            max={MAX_BOARD_COLS}
                            value={cols}
                            onChange={e => setCols(Number(e.target.value))}
                            className='game-settings__slider'
                        />
                        <span className='game-settings__value'>{cols}</span>
                    </div>
                    <div className='game-settings__range-labels'>
                        <span>{MIN_BOARD_COLS}</span>
                        <span>{MAX_BOARD_COLS}</span>
                    </div>
                </div>
                <div className='game-settings__field'>
                    <label htmlFor='win-length-input' className='game-settings__label'>
                        Фишек для победы:
                    </label>
                    <div className='game-settings__input-group'>
                        <input
                            id='win-length-input'
                            type='range'
                            min={MIN_WIN_LENGTH}
                            max={currentMaxWinLength}
                            value={adjustedWinLength}
                            onChange={e => handleWinLengthChange(Number(e.target.value))}
                            className='game-settings__slider'
                        />
                        <span className='game-settings__value'>{adjustedWinLength}</span>
                    </div>
                    <div className='game-settings__range-labels'>
                        <span>{MIN_WIN_LENGTH}</span>
                        <span>{currentMaxWinLength}</span>
                    </div>
                </div>
                <div className='game-settings__field'>
                    <label htmlFor='mode-select' className='game-settings__label'>
                        Режим игры:
                    </label>
                    <select
                        id='mode-select'
                        value={mode}
                        onChange={e => setMode(e.target.value as 'pvp' | 'pvai')}
                        className='game-settings__select'
                    >
                        <option value='pvp'>Игрок vs Игрок</option>
                        <option value='pvai'>Игрок vs AI</option>
                    </select>
                </div>
                {mode === 'pvai' && (
                    <div className='game-settings__field'>
                        <label htmlFor='ai-difficulty-select' className='game-settings__label'>
                            Сложность AI:
                        </label>
                        <select
                            id='ai-difficulty-select'
                            value={aiDifficulty}
                            onChange={e => setAiDifficulty(e.target.value as AIDifficulty)}
                            className='game-settings__select'
                        >
                            <option value='easy'>Легко</option>
                            <option value='medium'>Средне</option>
                            <option value='hard'>Сложно</option>
                        </select>
                    </div>
                )}
                <div className='game-settings__actions'>
                    <button onClick={handleSave} className='game-settings__save-button'>
                        Сохранить
                    </button>
                    {onCancel && (
                        <button onClick={onCancel} className='game-settings__cancel-button'>
                            Отмена
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
});
