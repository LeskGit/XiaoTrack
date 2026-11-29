


// "Nov 27". UTC because a date-only column comes back as midnight UTC: any other zone could show the day before
export const TITLE_DATE_FORMAT = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', timeZone: 'UTC' });

export const DEFAULT_SET_COUNT = 3;