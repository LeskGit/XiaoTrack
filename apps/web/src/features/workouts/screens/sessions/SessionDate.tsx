import { formatDayLabel, type DayKey } from '@/shared/utils';
import './session-date.css';

type SessionDateProps = {
    readonly dayKey: DayKey | null;
};

/** The small date block at the start of a row: weekday over day number, or a dash. */
export default function SessionDate({ dayKey }: SessionDateProps) {
    if (dayKey === null) {
        return (
            <span className="session-date">
                <span className="session-date-weekday" aria-hidden="true">—</span>
                <span className="session-date-day text-ink-muted" aria-hidden="true">·</span>
                <span className="sr-only">No date</span>
            </span>
        );
    }

    const { weekday, day } = formatDayLabel(dayKey);
    return (
        <span className="session-date">
            <span className="session-date-weekday">{weekday}</span>
            <span className="session-date-day">{day}</span>
        </span>
    );
}
