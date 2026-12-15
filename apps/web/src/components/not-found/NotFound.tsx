import { Link } from 'react-router';
import { Icon } from '../icons';
import { SearchIcon } from '../icons/library';

type NotFoundProps = {
    readonly title?: string;
    /** Why there is nothing here. For a failed request, from getErrorMessage like every error text. */
    readonly message: string;
    /** Where the way out leads, and what it says. */
    readonly backTo: string;
    readonly backLabel: string;
    /** Shown on its own, outside the app shell: centred in the whole viewport instead of its parent. */
    readonly fullPage?: boolean;
};

/** Nothing at this address: an unknown URL, or a resource the server doesn't have. */
export default function NotFound({ title = 'Page not found', message, backTo, backLabel, fullPage = false }: NotFoundProps) {
    return (
        // Fills the height its parent gives it (a grid cell, or the rest of a flex column with flex-1),
        // or the whole viewport on its own, and centres the card in it
        <div className={`grid flex-1 place-items-center p-6 ${fullPage ? 'min-h-dvh' : ''}`}>
            <section className="flex w-full max-w-md flex-col items-center gap-4 rounded-lg bg-surface px-6 py-10 text-center shadow-card">
                {/* Neutral accent tile: a missing page is not an error state, so no danger colour */}
                <span className="tone-tile grid h-12 w-12 place-items-center rounded-md">
                    <Icon icon={SearchIcon} size="custom" iconWeight="regular" className="h-6 w-6" />
                </span>
                <div className="flex flex-col gap-1.5">
                    <h2 className="text-heading font-semibold text-ink">{title}</h2>
                    <p className="text-body text-ink-muted">{message}</p>
                </div>
                {/* The page's only action, so the brand button */}
                <Link to={backTo} className="btn btn-primary">
                    {backLabel}
                </Link>
            </section>
        </div>
    );
}
