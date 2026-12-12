import { useState, type SubmitEvent } from 'react';
import { useNavigate } from 'react-router';
import Modal from '@/components/modals/Modal';
import { ModalPlacement, ModalSize } from '@/components/modals/modal.types';
import { getErrorMessage, reportError } from '@/shared/errors';
import { useCreateSession } from '../../queries/sessions.queries';
import { defaultSessionTitle, quickDates, toCreatePayload, type SessionFormDate } from '../../utils/sessionForm';
import { sessionPath } from '../../workouts.paths';
import './new-session-dialog.css';

type NewSessionDialogProps = {
    readonly isOpen: boolean;
    /** When the dialog was opened: its "today". */
    readonly openedAt: number;
    readonly onClose: () => void;
};

/** Title and date, both optional; once created, the session screen opens. */
export default function NewSessionDialog({ isOpen, openedAt, onClose }: NewSessionDialogProps) {
    const choices = quickDates(openedAt);
    const [title, setTitle] = useState('');
    const [date, setDate] = useState<SessionFormDate>(choices[0].value); // Today
    const createSession = useCreateSession();
    const navigate = useNavigate();

    const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        createSession.mutate(toCreatePayload(title, date), {
            onSuccess: (session) => {
                onClose();
                void navigate(sessionPath(session.id));
            },
            onError: (error) => reportError(error, 'sessionCreate'),
        });
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="New session"
            placement={ModalPlacement.Center}
            size={ModalSize.Medium}
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                {createSession.isError && (
                    <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-label text-danger-strong">
                        {getErrorMessage(createSession.error, 'sessionCreate')}
                    </p>
                )}

                <label className="flex flex-col gap-1.5">
                    <span className="text-label font-medium text-ink-soft">Title</span>
                    <input
                        // Focused by the dialog on open: typing a title is the first thing to do
                        data-autofocus
                        name="title"
                        maxLength={100}
                        value={title}
                        onChange={(event) => setTitle(event.target.value)}
                        // Left empty, the server names it this way
                        placeholder={defaultSessionTitle(date, openedAt)}
                        className="field"
                    />
                </label>

                <fieldset className="flex flex-col gap-2">
                    <legend className="mb-1.5 text-label font-medium text-ink-soft">Date</legend>
                    <div className="flex flex-wrap gap-2">
                        {choices.map((choice) => (
                            <button
                                key={choice.label}
                                type="button"
                                className="date-chip"
                                aria-pressed={date === choice.value}
                                onClick={() => setDate(choice.value)}
                            >
                                {choice.label}
                            </button>
                        ))}
                    </div>
                    <input
                        type="date"
                        aria-label="Date"
                        value={date}
                        onChange={(event) => setDate(event.target.value)}
                        className="field"
                    />
                </fieldset>

                <div className="flex justify-end gap-2">
                    <button type="button" className="btn btn-secondary" onClick={onClose}>
                        Cancel
                    </button>
                    {/* Flat accent: the screen under the dialog already has the gradient button */}
                    <button type="submit" className="btn btn-accent" disabled={createSession.isPending}>
                        {createSession.isPending ? 'Creating…' : 'Create session'}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
