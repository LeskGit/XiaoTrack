import { Skeleton } from '@/components/skeleton';

const CARDS = [0, 1, 2];

/** The screen's shape in grey bars, for the first load only. */
export default function SessionSkeleton() {
    return (
        <div className="flex flex-col gap-6" role="status" aria-label="Loading session">
            <div className="flex flex-col gap-2">
                <Skeleton className="w-32" />
                <Skeleton className="h-6 w-1/2" />
            </div>
            <div className="flex flex-col gap-3">
                {CARDS.map((card) => (
                    <div key={card} className="flex flex-col gap-2 rounded-lg bg-surface p-5 shadow-card">
                        <Skeleton className="h-4 w-1/3" />
                        <Skeleton className="w-1/2" />
                    </div>
                ))}
            </div>
        </div>
    );
}
