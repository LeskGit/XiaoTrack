import { useParams } from 'react-router';
import { getErrorMessage } from '@/shared/errors';
import { useSession } from '../../queries/sessions.queries';

export default function SessionScreen() {
    // The route always provides :id; the default only satisfies the type, without an `if` before the hook
    const { id = '' } = useParams<'id'>();
    const { data: session, isPending, error } = useSession(id);

    if (isPending) {
        return <p className="text-body text-ink-muted">Loading…</p>;
    }

    if (error) {
        return <p className="text-body text-danger">{getErrorMessage(error, 'sessionFetch')}</p>;
    }

    return <h2 className="text-heading font-semibold text-ink">{session.title}</h2>;
}
