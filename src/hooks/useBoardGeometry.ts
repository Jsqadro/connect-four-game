import { useMemo } from 'react';

interface BoardGeometry {
    cellSize: number;
    cellMargin: number;
    chipOffset: number;
}

const getCSSVariable = (name: string): number => {
    if (typeof window === 'undefined') return getDefaultValue(name);

    try {
        const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
        const parsed = parseInt(value, 10);

        if (isNaN(parsed) || parsed <= 0) {
            if (import.meta.env.DEV) {
                console.warn(`CSS variable ${name} has invalid value: ${value}. Using default.`);
            }
            return getDefaultValue(name);
        }

        return parsed;
    } catch (error) {
        if (import.meta.env.DEV) {
            console.error(`Error reading CSS variable ${name}:`, error);
        }
        return getDefaultValue(name);
    }
};

const getDefaultValue = (name: string): number => {
    const defaults: Record<string, number> = {
        '--cell-size': 70,
        '--cell-margin': 5,
        '--chip-size': 60,
        '--chip-offset': 10,
    };
    return defaults[name] || 0;
};

export function useBoardGeometry(): BoardGeometry {
    return useMemo(
        () => ({
            cellSize: getCSSVariable('--cell-size'),
            cellMargin: getCSSVariable('--cell-margin'),
            chipOffset: getCSSVariable('--chip-offset'),
        }),
        []
    );
}
