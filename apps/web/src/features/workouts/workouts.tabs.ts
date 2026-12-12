import type { PillTab } from '@/components/pill-tabs';
import { exercisesPath, workoutsPath } from './workouts.paths';

export const WorkoutsTab = {
    Sessions: 'sessions',
    Exercises: 'exercises',
} as const;

export type WorkoutsTab = typeof WorkoutsTab[keyof typeof WorkoutsTab];

/** What a Workouts child route puts in its `handle`: the tab it belongs to. */
export type WorkoutsTabHandle = {
    readonly tab: WorkoutsTab;
};

export const workoutsTabs = [
    { id: WorkoutsTab.Sessions, label: 'Sessions', to: workoutsPath },
    { id: WorkoutsTab.Exercises, label: 'Exercises', to: exercisesPath },
] as const satisfies ReadonlyArray<PillTab>;
