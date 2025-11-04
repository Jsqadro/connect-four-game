import { memo, useEffect, useState } from 'react';
import './Confetti.css';

interface ConfettiProps {
    active: boolean;
}

interface ConfettiPiece {
    id: number;
    left: string;
    animationDelay: string;
    backgroundColor: string;
}

const COLORS = ['#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#f43f5e'];
const PIECE_COUNT = 50;

export const Confetti = memo(({ active }: ConfettiProps) => {
    const [pieces, setPieces] = useState<ConfettiPiece[]>([]);

    useEffect(() => {
        if (active) {
            const newPieces: ConfettiPiece[] = Array.from({ length: PIECE_COUNT }, (_, i) => ({
                id: i,
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 0.5}s`,
                backgroundColor: COLORS[Math.floor(Math.random() * COLORS.length)],
            }));
            setPieces(newPieces);

            const timer = setTimeout(() => {
                setPieces([]);
            }, 4000);

            return () => clearTimeout(timer);
        }
    }, [active]);

    if (!active || pieces.length === 0) return null;

    return (
        <div className='confetti__container'>
            {pieces.map(piece => (
                <div
                    key={piece.id}
                    className='confetti__piece'
                    style={{
                        left: piece.left,
                        animationDelay: piece.animationDelay,
                        backgroundColor: piece.backgroundColor,
                    }}
                />
            ))}
        </div>
    );
});
