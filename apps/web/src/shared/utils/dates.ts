/** A calendar day as 'YYYY-MM-DD'. Two keys compare as strings, in date order. */
export type DayKey = string;

/** The local day of a Date, built from its local parts (toISOString would give the UTC day). */
export function toDayKey(date: Date): DayKey {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0'); // getMonth() counts from 0
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

export type DayLabel = {
    readonly weekday: string;
    readonly day: string;
};

const weekdayFormat = new Intl.DateTimeFormat('en-US', { weekday: 'short' });

/**
 * Local midnight of the day `days` after `date` (negative = before).
 * Through the Date constructor, which rolls over months and years; adding 24 h in milliseconds
 * would slip a day on a daylight saving change, when a day lasts 23 or 25 hours.
 */
export function addDays(date: Date, days: number): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** '2026-11-30' → local midnight of 30 November: formatted in the same zone, the day cannot shift. */
export function fromDayKey(dayKey: DayKey): Date {
    const [year, month, day] = dayKey.split('-').map(Number);
    return new Date(year, month - 1, day);
}

/** '2026-11-30' → { weekday: 'Mon', day: '30' }. */
export function formatDayLabel(dayKey: DayKey): DayLabel {
    const date = fromDayKey(dayKey);
    return { weekday: weekdayFormat.format(date), day: String(date.getDate()) };
}

// en-GB writes "Mon 30 Nov": weekday, day, then month
const shortDateFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

/** '2026-11-30' seen on 29 Nov → 'Tomorrow · Mon 30 Nov'. Only yesterday, today and tomorrow get a word. */
export function formatRelativeDay(dayKey: DayKey, now: number): string {
    const today = new Date(now);
    // Compared as day keys, not as dates: exact, whatever the time of day
    const words: Record<DayKey, string> = {
        [toDayKey(addDays(today, -1))]: 'Yesterday',
        [toDayKey(today)]: 'Today',
        [toDayKey(addDays(today, 1))]: 'Tomorrow',
    };
    const formatted = shortDateFormat.format(fromDayKey(dayKey));
    const word = words[dayKey];
    return word ? `${word} · ${formatted}` : formatted;
}

const MS_PER_MINUTE = 60_000;

/** Whole minutes from an ISO instant to a time in ms. Never negative: server and browser clocks can differ. */
export function minutesBetween(startIso: string, endMs: number): number {
    return Math.max(0, Math.floor((endMs - Date.parse(startIso)) / MS_PER_MINUTE));
}

/** 38 → '38 min', 64 → '1 h 04'. */
export function formatDuration(minutes: number): string {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const rest = String(minutes % 60).padStart(2, '0');
    return `${hours} h ${rest}`;
}
