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

/** '2026-11-30' → { weekday: 'Mon', day: '30' }. */
export function formatDayLabel(dayKey: DayKey): DayLabel {
    const [year, month, day] = dayKey.split('-').map(Number);
    // Local midnight of that day: formatted in the same zone, the weekday cannot shift
    const date = new Date(year, month - 1, day);
    return { weekday: weekdayFormat.format(date), day: String(day) };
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
