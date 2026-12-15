import { Outlet } from 'react-router-dom';

export default function MainContent() {
    return (
        // min-h-0 + overflow-y-auto: this is the element that scrolls, never the window.
        // The grid's single row stretches to the full height: a page's root is at least as tall as the area,
        // so it can centre its content (NotFound) or fill it (min-h-full on the Dashboard)
        <main className="@container/content grid min-h-0 overflow-y-auto">
            <Outlet />
        </main>
    )
}
