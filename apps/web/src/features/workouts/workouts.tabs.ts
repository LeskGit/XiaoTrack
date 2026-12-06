import type { PillTab } from '@/components/pill-tabs';
import { MainDomain } from '@/shared/types';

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
    { id: WorkoutsTab.Sessions, label: 'Sessions', to: `/${MainDomain.DomainWorkouts}` },
    { id: WorkoutsTab.Exercises, label: 'Exercises', to: `/${MainDomain.DomainWorkouts}/exercises` },
] as const satisfies ReadonlyArray<PillTab>;
