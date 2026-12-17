import { useState } from 'react';
import { NumberStepper } from '@/components/number-stepper';
import { toast } from '@/components/toast';
import { getErrorMessage, reportError } from '@/shared/errors';
import { useDebouncedCallback } from '@/shared/hooks';
import { useUpdateSessionExercise } from '../../../queries/sessionExercises.queries';

const REST_STEP = 15;
const SAVE_DELAY = 500;

type RestFieldProps = {
    readonly sessionExerciseId: string;
    /** The rest saved on the server, in seconds. */
    readonly restSeconds: number;
};

/** Rest between sets: shown at once, saved after a short pause. */
export default function RestField({ sessionExerciseId, restSeconds }: RestFieldProps) {
    const update = useUpdateSessionExercise();
    // null = nothing typed since the last save: show the server value
    const [draft, setDraft] = useState<number | null>(null);
    const shown = draft ?? restSeconds;

    const { schedule } = useDebouncedCallback((seconds: number) => {
        // Drop the draft only if it is still the value sent: a newer click keeps its own
        const settle = () => setDraft((current) => (current === seconds ? null : current));
        update.mutate(
            { id: sessionExerciseId, payload: { restSeconds: seconds } },
            {
                onSuccess: settle,
                onError: (error) => {
                    reportError(error, 'sessionExerciseUpdate');
                    toast.error(getErrorMessage(error, 'sessionExerciseUpdate'));
                    settle();
                },
            },
        );
    }, SAVE_DELAY);

    const change = (next: number) => {
        setDraft(next);     // the screen, at once
        schedule(next);     // the server, after a pause
    };

    return (
        <NumberStepper
            label="Rest"
            value={shown}
            onChange={change}
            step={REST_STEP}
            min={0}
            format={(seconds) => `${seconds} s`}
        />
    );
}