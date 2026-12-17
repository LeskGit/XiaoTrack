import { useRef, useState, type KeyboardEvent } from "react";
import { EditPenIcon } from "../icons/library";
import { IconButton } from "../icons";

type EditableTitleProps = {
    readonly value: string;
    readonly onSave: (next: string) => void;
    readonly editable: boolean
    readonly label: string;
    readonly maxLength?: number;
}

export default function EditableTitle({ value, onSave, editable, label, maxLength = 100 }: EditableTitleProps) {

    const [draft, setDraft] = useState<string | null>(null);
    const cancelled = useRef(false);

    const startEditing = () => {
        cancelled.current = false;
        setDraft(value);
    };

    const finishEditing = () => {
        const next = draft?.trim() ?? '';
        setDraft(null);
        if (cancelled.current || next === '' || next === value) return;
        onSave(next);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Enter') event.currentTarget.blur();
        if (event.key === 'Escape') {
            cancelled.current = true;
            event.currentTarget.blur();
        }
    };

    if (draft !== null) {
        return (
            <input
                autoFocus
                onFocus={(event) => event.currentTarget.select()}
                aria-label={label}
                maxLength={maxLength}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onBlur={finishEditing}
                onKeyDown={handleKeyDown}
                className="field text-heading font-semibold"
            />
        );
    }

    return (
        <div className="flex items-center gap-2">
            <h2 className="text-heading font-semibold text-ink">{value}</h2>
            {editable && (
                <IconButton
                    icon={EditPenIcon}
                    size="sm"
                    ariaLabel={`Edit ${label.toLowerCase()}`}
                    onClick={startEditing}
                    classNameBtn="btn btn-ghost btn-icon"
                />
            )}
        </div>
    );
}