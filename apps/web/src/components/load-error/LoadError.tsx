type LoadErrorProps = {
    /** Text for the user, from getErrorMessage: this component never words an error itself. */
    readonly message: string;
    readonly onRetry: () => void;
    /** A request is in flight: the button waits, so a double click never sends two. */
    readonly isRetrying: boolean;
    /**
     * block: nothing loaded, the error takes the place of the content.
     * banner: a reload failed, the error sits above the content that is still shown.
     */
    readonly variant?: 'block' | 'banner';
};

/** A failed load, with a Retry button. */
export default function LoadError({ message, onRetry, isRetrying, variant = 'block' }: LoadErrorProps) {
    const retryButton = (
        <button type="button" className="btn btn-secondary" disabled={isRetrying} onClick={onRetry}>
            Retry
        </button>
    );

    if (variant === 'banner') {
        return (
            <div role="alert" className="flex items-center justify-between gap-3 rounded-md bg-danger-soft px-4 py-2.5">
                <p className="text-label text-danger-strong">{message}</p>
                {retryButton}
            </div>
        );
    }

    return (
        <div role="alert" className="flex flex-col items-start gap-3 rounded-lg bg-surface p-5 shadow-card">
            <p className="text-body text-danger">{message}</p>
            {retryButton}
        </div>
    );
}
