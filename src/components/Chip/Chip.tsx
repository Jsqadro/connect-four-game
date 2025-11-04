import { memo } from 'react';
import type { Coordinate, PlayerId } from '../../types/game';

interface ChipProps {
    coord: Coordinate;
    player: PlayerId;
    geometry: { cellSize: number; cellMargin: number; chipOffset: number };
    isAnimating: boolean;
    isWinning: boolean;
    isPreview?: boolean;
    previewStyle?: { left: string; top: string };
}

export const Chip = memo(
    ({ coord, player, geometry, isAnimating, isWinning, isPreview = false, previewStyle }: ChipProps) => {
        const style = previewStyle
            ? previewStyle
            : {
                  left: `${coord[1] * (geometry.cellSize + 2 * geometry.cellMargin) + geometry.chipOffset}px`,
                  top: `${coord[0] * (geometry.cellSize + 2 * geometry.cellMargin) + geometry.chipOffset}px`,
              };

        const playerModifier = player === 'player_1' ? 'player-1' : 'player-2';
        const classes = ['chip', `chip--${playerModifier}`];
        if (isAnimating) classes.push('chip--dropping');
        if (isWinning) classes.push('chip--winning');
        if (isPreview) classes.push('chip--preview');
        const className = classes.join(' ');

        return (
            <div className={className} style={style}>
                <span className='chip__symbol'>Т</span>
            </div>
        );
    }
);
