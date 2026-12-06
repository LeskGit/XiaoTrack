import { Link } from 'react-router';
import type { PillTab } from './pillTabs.types';
import './pill-tabs.css';

type PillTabsProps = {
    readonly tabs: ReadonlyArray<PillTab>;
    /** Decided by the caller: the tabs don't read the URL, so they stay usable by any domain. */
    readonly activeId: string | undefined;
    readonly ariaLabel: string;
};

export default function PillTabs({ tabs, activeId, ariaLabel }: PillTabsProps) {
    return (
        <nav aria-label={ariaLabel} className="pill-tabs">
            {tabs.map((tab) => (
                <Link
                    key={tab.id}
                    to={tab.to}
                    className="pill-tab"
                    // Read out by screen readers, and the hook for the active style
                    aria-current={tab.id === activeId ? 'page' : undefined}
                >
                    {tab.label}
                </Link>
            ))}
        </nav>
    );
}
