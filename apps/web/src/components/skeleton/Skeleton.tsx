import './skeleton.css';

type SkeletonProps = {
    /** Size and shape from the caller, e.g. "h-4 w-1/2". */
    readonly className?: string;
};

/** A grey placeholder bar with a moving shine, shown while data loads. */
export default function Skeleton({ className = '' }: SkeletonProps) {
    return <span className={`skeleton ${className}`} aria-hidden="true" />;
}
