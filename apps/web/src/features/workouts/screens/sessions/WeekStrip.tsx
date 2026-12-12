import { formatDayLabel } from '@/shared/utils';
import type { WeekDay } from '../../utils/buildWeek';
import { sessionStatusLabels } from '../../workouts.labels';
import './week-strip.css';

type WeekStripProps = {
    readonly days: readonly WeekDay[];
};

/** This week, Monday to Sunday: one dot per day with sessions, today highlighted. */
export default function WeekStrip({ days }: WeekStripProps) {
    return (
        <ol className="week-strip" aria-label="This week">
            {days.map((day) => {
                const { weekday, day: number } = formatDayLabel(day.key);
                const spoken = [
                    `${weekday} ${number}`,
                    day.isToday ? 'today' : null,
                    day.mark ? sessionStatusLabels[day.mark].toLowerCase() : null,
                ].filter(Boolean).join(', ');

                return (
                    <li key={day.key} className={day.isToday ? 'week-day is-today' : 'week-day'}>
                        {/* Drawn for the eyes, read out as one sentence ("Sun 13, today, done") */}
                        <span className="week-day-weekday" aria-hidden="true">{weekday}</span>
                        <span className="week-day-number" aria-hidden="true">{number}</span>
                        <span className="week-dot" data-mark={day.mark ?? 'NONE'} aria-hidden="true" />
                        <span className="sr-only">{spoken}</span>
                    </li>
                );
            })}
        </ol>
    );
}
