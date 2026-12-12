import { useState } from 'react';
import NewSessionDialog from './NewSessionDialog';

/** The screen's main action, with the dialog it opens. */
export default function NewSessionButton() {
    const [isOpen, setIsOpen] = useState(false);
    // Read in the click handler, where reading the clock is allowed (never during render).
    // A new value at each opening: as the dialog's key, it remounts the form empty.
    // null = never opened yet, nothing to mount.
    const [openedAt, setOpenedAt] = useState<number | null>(null);

    const open = () => {
        setOpenedAt(Date.now());
        setIsOpen(true);
    };

    return (
        <>
            <button type="button" className="btn btn-primary" onClick={open}>
                New session
            </button>
            {openedAt !== null && (
                <NewSessionDialog key={openedAt} isOpen={isOpen} openedAt={openedAt} onClose={() => setIsOpen(false)} />
            )}
        </>
    );
}
