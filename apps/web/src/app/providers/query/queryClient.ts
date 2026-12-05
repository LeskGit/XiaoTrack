import { QueryClient } from '@tanstack/react-query';
import { isClientError } from '@/shared/errors';

const MAX_READ_RETRIES = 3;

/** The app's single cache, with its global settings. */
export function createQueryClient(): QueryClient {
    return new QueryClient({
        defaultOptions: {
            queries: {
                staleTime: 30_000,
                // A refused request (4xx) gives the same answer again; network and server errors may not
                retry: (failureCount, error) => !isClientError(error) && failureCount < MAX_READ_RETRIES,
            },
        },
    });
}
