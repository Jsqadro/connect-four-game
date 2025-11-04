import { memo } from 'react';

interface BoardCellProps {
    column: number;
    canMove: boolean;
    onColumnClick: (column: number) => void;
    onMouseEnter: (column: number) => void;
    onMouseLeave: () => void;
}

export const BoardCell = memo(
    ({ column, canMove, onColumnClick, onMouseEnter, onMouseLeave }: BoardCellProps) => {
        return (
            <div
                className='board__cell'
                onClick={() => onColumnClick(column)}
                onMouseEnter={() => onMouseEnter(column)}
                onMouseLeave={onMouseLeave}
                style={{ cursor: canMove ? 'pointer' : 'default' }}
                role='generic'
            />
        );
    }
);
