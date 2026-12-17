import { describe, expect, it } from 'vitest';
import { MeasureType } from '@xiaotrack/contracts';
import { exerciseSummary, planSummary, setTargetPill } from './sessionStats';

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

const repsSet = (targetReps: number | null, targetRepsMax: number | null = null, targetWeight: number | null = null) => ({
    measureType: MeasureType.RepsWeight,
    targetReps,
    targetRepsMax,
    targetWeight,
    targetDuration: null,
});

const timeSet = (targetDuration: number | null) => ({
    measureType: MeasureType.DurationDistance,
    targetReps: null,
    targetRepsMax: null,
    targetWeight: null,
    targetDuration,
});

describe('setTargetPill', () => {
    it('a range of reps', () => {
        expect(setTargetPill(repsSet(6, 8))).toBe('6–8');
    });

    it('an exact number of reps', () => {
        expect(setTargetPill(repsSet(8))).toBe('8');
    });

    it('a duration', () => {
        expect(setTargetPill(timeSet(60))).toBe('60 s');
    });

    it('a dash when nothing is planned yet', () => {
        expect(setTargetPill(repsSet(null))).toBe('—');
        expect(setTargetPill(timeSet(null))).toBe('—');
    });
});

describe('exerciseSummary', () => {
    it('sets, weight of the first set, rest', () => {
        const exercise = { restSeconds: 120, sessionSets: [repsSet(6, 8, 80), repsSet(8, null, 70)] };
        expect(exerciseSummary(exercise)).toBe('2 sets · 80 kg · rest 120 s');
    });

    it('a weight of 0 reads as bodyweight', () => {
        expect(exerciseSummary({ restSeconds: 60, sessionSets: [repsSet(10, null, 0)] })).toBe('1 set · bodyweight · rest 60 s');
    });

    it('no weight part when none is planned', () => {
        expect(exerciseSummary({ restSeconds: 60, sessionSets: [timeSet(60), timeSet(60)] })).toBe('2 sets · rest 60 s');
        expect(exerciseSummary({ restSeconds: 90, sessionSets: [] })).toBe('0 sets · rest 90 s');
    });
});
