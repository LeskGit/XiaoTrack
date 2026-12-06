import type { QueryClient } from '@tanstack/react-query';
import { workoutsKeys } from './queryKeys';

/**
 * Refreshes the sessions after a write, whether it worked or not:
 * a refused write often means the screen is out of date.
 */
export function refreshSessions(queryClient: QueryClient) {
    const invalidate = () => queryClient.invalidateQueries({ queryKey: workoutsKeys.sessions() });
    return {
        // Waited for: the button stays busy until the screen shows the new state
        onSuccess: invalidate,
        // Not waited for: with the network down, the refetch would hold the error back for seconds
        onError: () => {
            void invalidate();
        },
    };
}
