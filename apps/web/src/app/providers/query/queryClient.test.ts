import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/shared/api';
import { createQueryClient } from './queryClient';

describe('createQueryClient', () => {
    it('calls onUnauthorized when a query gets a 401', async () => {
        const onUnauthorized = vi.fn();
        const queryClient = createQueryClient(onUnauthorized);

        await expect(
            queryClient.fetchQuery({ queryKey: ['test'], queryFn: () => Promise.reject(new ApiError(401, 'Unauthorized')) }),
        ).rejects.toThrow();

        expect(onUnauthorized).toHaveBeenCalledOnce();
    });

    it('ignores the other refusals', async () => {
        const onUnauthorized = vi.fn();
        const queryClient = createQueryClient(onUnauthorized);

        await queryClient
            .fetchQuery({ queryKey: ['test'], queryFn: () => Promise.reject(new ApiError(404, 'Not found')) })
            .catch(() => undefined);

        expect(onUnauthorized).not.toHaveBeenCalled();
    });
});