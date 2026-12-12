import { useEffect, useState, type ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { createQueryClient } from './queryClient';
import { AuthStatus, useAuth } from '@/features/auth';

type QueryProviderProps = {
    readonly children: ReactNode;
};

/** Gives the whole app access to the cache. */
export default function QueryProvider({ children }: QueryProviderProps) {
    // Lazy initial state: createQueryClient runs once, on the first render, never again
    const { status, expireSession } = useAuth();
    const [queryClient] = useState(() => createQueryClient(expireSession));

    useEffect(() => {
        if (status === AuthStatus.Anonymous) queryClient.clear();
    }, [status, queryClient]);

    return (
        <QueryClientProvider client={queryClient}>
            {children}
            <ReactQueryDevtools initialIsOpen={false} />
        </QueryClientProvider>
    );
}
