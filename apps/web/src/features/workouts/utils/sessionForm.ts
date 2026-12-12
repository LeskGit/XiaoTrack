// The logic of the session form (title and date): what it offers, what it shows, what it sends.
import type { CreateSessionPayload } from '@xiaotrack/contracts';
import { addDays, fromDayKey, toDayKey, type DayKey } from '@/shared/utils';

/** The date of the form, as a date input gives it: a day, or '' for no date. */
export type SessionFormDate = DayKey | '';

export const NO_DATE = '' satisfies SessionFormDate;

export type QuickDate = {
    readonly label: string;
    readonly value: SessionFormDate;
};

/** The one-click choices of the form, from the moment the dialog was opened. */
export function quickDates(now: number): QuickDate[] {
    const today = new Date(now);
    return [
        { label: 'Today', value: toDayKey(today) },
        { label: 'Tomorrow', value: toDayKey(addDays(today, 1)) },
        { label: 'No date', value: NO_DATE },
    ];
}

const titleDayFormat = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' });

/**
 * The title the server gives a session created without one ("Workout Dec 13"), shown as a hint.
 * Mirrors the server rule: if it changes there, only this hint goes wrong, never the saved title.
 */
export function defaultSessionTitle(date: SessionFormDate, now: number): string {
    const day = date === NO_DATE ? new Date(now) : fromDayKey(date);
    return `Workout ${titleDayFormat.format(day)}`;
}

/** What the form sends: a blank title or no date are left out, so the server applies its defaults. */
export function toCreatePayload(title: string, date: SessionFormDate): CreateSessionPayload {
    const trimmed = title.trim();
    return {
        ...(trimmed !== '' && { title: trimmed }),
        ...(date !== NO_DATE && { scheduledDate: date }),
    };
}
