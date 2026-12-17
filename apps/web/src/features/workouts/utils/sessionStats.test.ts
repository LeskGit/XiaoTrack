import { describe, expect, it } from 'vitest';
import { planSummary } from './sessionStats';

// Only the length of each set list matters here
const exerciseWith = (setCount: number) => ({ sessionSets: Array.from({ length: setCount }, () => ({}) as never) });

describe('planSummary', () => {
    it('counts exercises and sets', () => {
        expect(planSummary([exerciseWith(4), exerciseWith(3), exerciseWith(3), exerciseWith(3)])).toBe('4 exercises · 13 sets');
    });

    it('singular for one', () => {
        expect(planSummary([exerciseWith(1)])).toBe('1 exercise · 1 set');
    });

    it('an empty plan', () => {
        expect(planSummary([])).toBe('0 exercises · 0 sets');
    });
});
