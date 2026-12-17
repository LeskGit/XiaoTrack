import { useRef } from 'react';
import { Icon, IconButton } from '@/components/icons';
import { CalendarCheckIcon, XIcon } from '@/components/icons/library';
import { toast } from '@/components/toast';
import { getErrorMessage, reportError } from '@/shared/errors';
import { formatRelativeDay, type DayKey } from '@/shared/utils';
import { useUpdateSession } from '../../../queries/sessions.queries';
import './session-date-field.css';

type SessionDateFieldProps = {
    readonly sessionId: string;
    /** The planned day, or null when none was chosen. */
    readonly dayKey: DayKey | null;
    /** The screen's "now", to say Today or Tomorrow. */
    readonly now: number;
};

/** The planned day above the title: a click opens the browser's calendar, the cross removes the date. */
export default function SessionDateField({ sessionId, dayKey, now }: SessionDateFieldProps) {
    const updateSession = useUpdateSession();
    const picker = useRef<HTMLInputElement>(null);

    // While the save is on its way, show the chosen day (undefined: nothing pending for the date)
    const pending = updateSession.isPending ? updateSession.variables.payload.scheduledDate : undefined;
    const shown = pending !== undefined ? pending : dayKey;

    const save = (next: DayKey | null) => {
        if (next === shown) return;
        updateSession.mutate(
            { id: sessionId, payload: { scheduledDate: next } },
            {
                onError: (error) => {
                    reportError(error, 'sessionUpdate');
                    toast.error(getErrorMessage(error, 'sessionUpdate'));
                },
            },
        );
    };

    const openPicker = () => {
        try {
            picker.current?.showPicker();
        } catch {
            // Browser without showPicker: the focused field opens from the keyboard instead
            picker.current?.focus();
        }
    };

    const label = shown === null ? 'No date' : formatRelativeDay(shown, now);

    return (
        <div className="session-date-field">
            <button type="button" className="session-date-trigger" onClick={openPicker} aria-label={`Change date, ${label}`}>
                <Icon icon={CalendarCheckIcon} size="sm" />
                {label}
            </button>
            {shown !== null && (
                <IconButton icon={XIcon} size="sm" ariaLabel="Remove date" onClick={() => save(null)} classNameBtn="btn btn-ghost btn-icon" />
            )}
            {/* Never seen: only its calendar is, opened by the button above */}
            <input
                ref={picker}
                type="date"
                tabIndex={-1}
                aria-hidden="true"
                className="session-date-picker"
                value={shown ?? ''}
                onChange={(event) => save(event.target.value || null)}
            />
        </div>
    );
}