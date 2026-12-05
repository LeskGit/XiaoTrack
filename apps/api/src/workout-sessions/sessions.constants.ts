


// "Nov 27". UTC because a date-only column comes back as midnight UTC: any other zone could show the day before
export const TITLE_DATE_FORMAT = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', timeZone: 'UTC' });

export const DEFAULT_SET_COUNT = 3;

// Columns of a session that never leave the server. Passed to every query whose result is sent back;
// the access checks (SessionAccessService) read ownerId and do not use it.
export const SESSION_OMIT = { ownerId: true } as const;