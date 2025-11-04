import { memo, useMemo, useState } from 'react';
import { useBoardAnimation } from '../../hooks/useBoardAnimation';
import { useBoardGeometry } from '../../hooks/useBoardGeometry';
import type { BoardConfig, Coordinate, GameState, PlayerId } from '../../types/game';
import { generateMaskImage } from '../../utils/maskGenerator';
import { getPlayerForMoveCount } from '../../utils/player';
import { BoardCell } from '../BoardCell/BoardCell';
import { Chip } from '../Chip/Chip';
import './Board.css';

interface BoardProps {
    gameState: GameState;
    onColumnClick: (column: number) => void;
    canMove: boolean;
    config: BoardConfig;
}

export const Board = memo(({ gameState, onColumnClick, canMove, config }: BoardProps) => {
    const [hoveredColumn, setHoveredColumn] = useState<number | null>(null);
    const geometry = useBoardGeometry();
    const { animatingCell, showWinningAnimation } = useBoardAnimation(gameState);

    const totalChips = gameState.player_1.length + gameState.player_2.length;
    const currentPlayer: PlayerId = getPlayerForMoveCount(totalChips);

    const winningCellsSet = useMemo(() => {
        if (!gameState.winner) return new Set<string>();
        return new Set(gameState.winner.positions.map(pos => `${pos[0]},${pos[1]}`));
    }, [gameState.winner]);

    const isWinningCell = (row: number, col: number): boolean => {
        return winningCellsSet.has(`${row},${col}`);
    };

    const isAnimating = (coord: Coordinate): boolean => {
        return animatingCell !== null && animatingCell[0] === coord[0] && animatingCell[1] === coord[1];
    };

    const previewChipPosition = useMemo(() => {
        if (hoveredColumn === null || !canMove) return null;

        if (hoveredColumn < 0 || hoveredColumn >= config.cols) return null;

        const player1InColumn = gameState.player_1.filter(c => c[1] === hoveredColumn);
        const player2InColumn = gameState.player_2.filter(c => c[1] === hoveredColumn);
        const totalInColumn = player1InColumn.length + player2InColumn.length;

        if (totalInColumn >= config.rows) return null;

        const targetRow = config.rows - 1 - totalInColumn;

        return {
            left: `${hoveredColumn * (geometry.cellSize + 2 * geometry.cellMargin) + geometry.chipOffset}px`,
            top: `${targetRow * (geometry.cellSize + 2 * geometry.cellMargin) + geometry.chipOffset}px`,
            player: currentPlayer,
        };
    }, [
        hoveredColumn,
        canMove,
        gameState.player_1,
        gameState.player_2,
        currentPlayer,
        geometry,
        config.rows,
        config.cols,
    ]);

    return (
        <div className='board__container'>
            <div
                className='board__background'
                style={
                    {
                        '--board-cols': config.cols,
                        '--board-rows': config.rows,
                    } as React.CSSProperties
                }
            />

            <div
                className='board__chips-layer'
                style={
                    {
                        '--board-cols': config.cols,
                        '--board-rows': config.rows,
                        maskImage: generateMaskImage(config),
                        WebkitMaskImage: generateMaskImage(config),
                    } as React.CSSProperties
                }
            >
                {previewChipPosition && (
                    <Chip
                        coord={[0, hoveredColumn!]}
                        player={previewChipPosition.player}
                        geometry={geometry}
                        isAnimating={false}
                        isWinning={false}
                        isPreview={true}
                        previewStyle={{
                            left: previewChipPosition.left,
                            top: previewChipPosition.top,
                        }}
                    />
                )}

                {gameState.player_1.map(coord => (
                    <Chip
                        key={`p1-${coord[0]}-${coord[1]}`}
                        coord={coord}
                        player='player_1'
                        geometry={geometry}
                        isAnimating={isAnimating(coord)}
                        isWinning={showWinningAnimation && isWinningCell(coord[0], coord[1])}
                    />
                ))}
                {gameState.player_2.map(coord => (
                    <Chip
                        key={`p2-${coord[0]}-${coord[1]}`}
                        coord={coord}
                        player='player_2'
                        geometry={geometry}
                        isAnimating={isAnimating(coord)}
                        isWinning={showWinningAnimation && isWinningCell(coord[0], coord[1])}
                    />
                ))}
            </div>

            <div
                className='board'
                style={
                    {
                        '--board-cols': config.cols,
                        '--board-rows': config.rows,
                    } as React.CSSProperties
                }
            >
                {Array.from({ length: config.rows }, (_, row) => (
                    <div key={row} className='board__row'>
                        {Array.from({ length: config.cols }, (_, col) => (
                            <BoardCell
                                key={col}
                                column={col}
                                canMove={canMove}
                                onColumnClick={col => {
                                    if (canMove && col >= 0 && col < config.cols) {
                                        onColumnClick(col);
                                    }
                                }}
                                onMouseEnter={setHoveredColumn}
                                onMouseLeave={() => setHoveredColumn(null)}
                            />
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
});
