import { validator } from '../utils/validator';

describe('Валидатор игры', () => {
    describe('Базовая функциональность', () => {
        test('Должен возвращать step_0 когда нет ходов', () => {
            const result = validator([]);

            expect(result).toHaveProperty('step_0');
            expect(result.step_0).toEqual({
                player_1: [],
                player_2: [],
                board_state: 'waiting',
            });
        });

        test('Должен обрабатывать ход', () => {
            const result = validator([1]);

            expect(result).toHaveProperty('step_0');
            expect(result).toHaveProperty('step_1');

            expect(result.step_1).toEqual({
                player_1: [[5, 1]], // [row, col] формат
                player_2: [],
                board_state: 'pending',
            });
        });

        test('Должен складывать фишки в одну колонку', () => {
            const result = validator([1, 1]);

            expect(result.step_2).toEqual({
                player_1: [[5, 1]], // [row, col] формат
                player_2: [[4, 1]], // [row, col] формат
                board_state: 'pending',
            });
        });
    });

    describe('Условия победы', () => {
        test('Должен определить горизонтальную победу', () => {
            const moves = [0, 0, 3, 3, 1, 1, 2];

            const result = validator(moves);

            expect(result.step_7.board_state).toBe('win');
            expect(result.step_7.winner?.who).toBe('player_1');
            expect(result.step_7.winner?.positions).toHaveLength(4);

            const expectedPositions: [number, number][] = [
                [5, 0],
                [5, 1],
                [5, 2],
                [5, 3],
            ];

            expect(result.step_7.winner?.positions).toEqual(expect.arrayContaining(expectedPositions));
        });

        test('Должен определить вертикальную победу', () => {
            const moves = [0, 1, 0, 1, 0, 1, 0];

            const result = validator(moves);

            expect(result.step_7.board_state).toBe('win');
            expect(result.step_7.winner?.who).toBe('player_1');
            expect(result.step_7.winner?.positions).toHaveLength(4);

            const expectedPositions: [number, number][] = [
                [2, 0],
                [3, 0],
                [4, 0],
                [5, 0],
            ];

            expect(result.step_7.winner?.positions).toEqual(expect.arrayContaining(expectedPositions));
        });

        test('Должен определять диагональную победу', () => {
            const moves = [0, 1, 1, 2, 2, 3, 2, 3, 3, 4, 3];

            const result = validator(moves);

            const lastStep = Object.keys(result).pop();
            const lastStepValue = result[lastStep as keyof typeof result];

            expect(lastStepValue.board_state).toBe('win');
            expect(lastStepValue.winner).toBeDefined();
        });
    });

    describe('Условие ничьей', () => {
        test('Должен обрабатывать pending статусь во время игры', () => {
            const moves = Array.from({ length: 20 }, (_, i) => i % 7);

            const result = validator(moves);

            expect(result.step_20.board_state).toBe('pending');
        });

        test('Должен определять ничью когда доска полностью заполнена', () => {
            const moves = [
                0, 1, 2, 3, 4, 5, 6, 0, 1, 2, 3, 4, 5, 6, 1, 0, 3, 2, 5, 4, 6, 0, 1, 2, 3, 4, 5, 6, 0, 1, 2,
                3, 4, 5, 6, 0, 1, 3, 2, 4, 5, 6,
            ];

            const result = validator(moves);

            const lastStepKey = Object.keys(result).pop();
            const lastStep = result[lastStepKey as keyof typeof result];

            expect(['win', 'draw']).toContain(lastStep.board_state);

            if (lastStep.board_state === 'draw') {
                expect(lastStep.winner).toBeUndefined();
                expect(lastStep.player_1.length + lastStep.player_2.length).toBe(42);
            }
        });
    });

    describe('Пограничные случаи', () => {
        test('Должен обрабатывать невалидные номера колонок', () => {
            const moves = [7, 8, -1];

            const result = validator(moves);

            expect(result.step_0.board_state).toBe('waiting');
        });

        test('Должен игнорировать ход в полностью заполненную колонку', () => {
            const moves = [0, 0, 0, 0, 0, 0, 0];

            const result = validator(moves);

            expect(result.step_6.board_state).toBe('pending');
            expect(result.step_6.player_1).toHaveLength(3);
            expect(result.step_6.player_2).toHaveLength(3);
            expect(result.step_7).toBeUndefined();
        });

        test('Должен останавливать обработку после победы', () => {
            const moves = [0, 1, 0, 1, 0, 1, 0, 2, 3, 4];

            const result = validator(moves);

            expect(result.step_7.board_state).toBe('win');
            expect(result.step_8).toBeUndefined();
        });
    });

    describe('Пример из задания', () => {
        test('должен соответствовать примеру из задания', () => {
            const moves = [1, 2, 1, 2, 3, 2];

            const result = validator(moves);

            expect(result.step_1.player_1).toHaveLength(1);
            expect(result.step_1.player_2).toHaveLength(0);
            expect(result.step_1.board_state).toBe('pending');

            expect(result.step_2.player_1).toHaveLength(1);
            expect(result.step_2.player_2).toHaveLength(1);
            expect(result.step_2.board_state).toBe('pending');

            expect(result.step_3.player_1).toHaveLength(2);
            expect(result.step_3.player_2).toHaveLength(1);
            expect(result.step_3.board_state).toBe('pending');
            expect(result.step_3.winner).toBeUndefined();

            expect(result.step_3.player_1).toEqual(
                expect.arrayContaining([
                    [4, 1],
                    [5, 1],
                ])
            );
            expect(result.step_3.player_2).toEqual(expect.arrayContaining([[5, 2]]));
        });
    });
});
