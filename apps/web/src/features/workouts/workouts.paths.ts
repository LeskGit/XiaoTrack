import { MainDomain } from '@/shared/types';

// Workouts URLs, built in one place. No screen is imported here,
// so any file (dialog, dashboard widget) can use them without an import cycle.
export const workoutsPath = `/${MainDomain.DomainWorkouts}`;
export const exercisesPath = `${workoutsPath}/exercises`;
export const sessionPath = (id: string) => `${workoutsPath}/sessions/${id}`;
