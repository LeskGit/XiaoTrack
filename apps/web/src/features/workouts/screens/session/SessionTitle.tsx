import { toast } from "@/components/toast";
import { useUpdateSession } from "../../queries/sessions.queries";
import { getErrorMessage, reportError  } from "@/shared/errors";
import { EditableTitle } from "@/components/editable-title";

type SessionTitleProps = {
    readonly sessionId: string;
    readonly title: string;
    readonly editable: boolean;
}

export default function SessionTitle({sessionId, title, editable}: SessionTitleProps) {

    const updateSession = useUpdateSession();
    const shown = updateSession.isPending ? (updateSession.variables.payload.title ?? title) : title;

    const save = (next: string) => {
        updateSession.mutate(
            { id: sessionId, payload: {title: next }},
            {
                onError: (error) => {
                    reportError(error, 'sessionUpdate');
                    toast.error(getErrorMessage(error, 'sessionUpdate'));
                },
            },
        );
    };

    return <EditableTitle value={shown} onSave={save} editable={editable} label="Session title" />
}