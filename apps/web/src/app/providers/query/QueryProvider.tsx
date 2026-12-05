import { useState, type ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { createQueryClient } from './queryClient';

type QueryProviderProps = {
    readonly children: ReactNode;
};

/** Gives the whole app access to the cache (useQuery, useMutation). */
export default function QueryProvider({ children }: QueryProviderProps) {
    // Lazy initial state: createQueryClient runs once, on the first render, never again
    const [queryClient] = useState(createQueryClient);

    return (
        <QueryClientProvider client={queryClient}>
            {children}
            <ReactQueryDevtools initialIsOpen={false} />
        </QueryClientProvider>
    );
}
