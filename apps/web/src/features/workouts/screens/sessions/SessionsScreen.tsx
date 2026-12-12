import NewSessionButton from './NewSessionButton';
import SessionsList from './SessionsList';

/** The sessions tab: its main action above the list. */
export default function SessionsScreen() {
    return (
        <div className="flex flex-col gap-6">
            {/* Outside the list: creating stays possible while it loads or fails */}
            <div className="flex justify-end">
                <NewSessionButton />
            </div>
            <SessionsList />
        </div>
    );
}
