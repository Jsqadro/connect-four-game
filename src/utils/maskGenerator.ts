import type { BoardConfig } from '../types/game';

// Градиент доски для создания эффекта объемности
export function generateMaskImage(config: BoardConfig): string {
    const { rows, cols } = config;
    const gradients: string[] = [];

    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            const x = `calc(var(--cell-size) / 2 + var(--cell-margin) + ${col} * (var(--cell-size) + 2 * var(--cell-margin)))`;
            const y = `calc(var(--cell-size) / 2 + var(--cell-margin) + ${row} * (var(--cell-size) + 2 * var(--cell-margin)))`;

            gradients.push(
                `radial-gradient(circle at ${x} ${y}, black calc(var(--cell-size) / 2), transparent calc(var(--cell-size) / 2 + 1px))`
            );
        }
    }

    return gradients.join(', ');
}
