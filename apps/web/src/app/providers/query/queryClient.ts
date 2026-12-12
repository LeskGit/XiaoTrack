import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { ErrorKind, isClientError, toErrorKind } from '@/shared/errors';

const MAX_READ_RETRIES = 3;

/** The app's single cache, with its global settings. */
export function createQueryClient(onUnauthorized: () => void): QueryClient {

    // A 401 ends the session, whatever the screen that made the request
    const handleError = (error: unknown) => {
        if (toErrorKind(error) === ErrorKind.Unauthorized) onUnauthorized();
    };

    return new QueryClient({
        queryCache: new QueryCache({ onError: handleError }),
        mutationCache: new MutationCache({ onError: handleError }),
        defaultOptions: {
            queries: {
                staleTime: 30_000,
                // A refused request gives the same answer again; network and server errors may not
                retry: (failureCount, error) => !isClientError(error) && failureCount < MAX_READ_RETRIES,
            },
        },
    });
}
