import { Skeleton } from '@/components/skeleton';
import './session-list.css';

const ROWS = [0, 1, 2];

/** The screen's shape in grey bars, for the first load only. */
export default function SessionsSkeleton() {
    return (
        <div className="flex flex-col gap-6" role="status" aria-label="Loading sessions">
            <div className="session-card flex flex-col gap-2 p-5">
                <Skeleton className="w-24" />
                <Skeleton className="h-5 w-1/2" />
            </div>
            <div className="session-card">
                {ROWS.map((row) => (
                    <div key={row} className="flex items-center gap-3 px-4 py-5">
                        <Skeleton className="h-8 w-8" />
                        <Skeleton className="h-4 flex-1" />
                    </div>
                ))}
            </div>
        </div>
    );
}
