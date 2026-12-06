import { Outlet, useMatches } from 'react-router';
import { PillTabs } from '@/components/pill-tabs';
import { workoutsTabs, type WorkoutsTabHandle } from '../workouts.tabs';

export default function WorkoutsLayout() {
    const matches = useMatches();

    // Each child route says which tab it belongs to; the deepest one wins,
    // so /workouts/sessions/:id keeps Sessions active without testing any path here.
    const activeTab = matches
        .map((match) => (match.handle as Partial<WorkoutsTabHandle> | undefined)?.tab)
        .findLast((tab) => tab !== undefined);

    return (
        <div className="flex flex-col gap-6">
            <PillTabs tabs={workoutsTabs} activeId={activeTab} ariaLabel="Workouts sections" />
            <Outlet />
        </div>
    );
}
