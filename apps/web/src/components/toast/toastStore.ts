export const ToastVariant = {
    Error: 'error',
} as const;
export type ToastVariant = typeof ToastVariant[keyof typeof ToastVariant];

export type ToastItem = {
    readonly id: string;
    readonly variant: ToastVariant;
    readonly message: string;
};

const MAX_TOASTS = 3;
const TOAST_DURATION_MS = 5_000;

export type Listener = () => void;

// Lives outside React so any code can show a toast, not only components.
// Always replaced, never mutated: React spots a change by comparing references.
let toasts: ReadonlyArray<ToastItem> = [];
const listeners = new Set<Listener>();

function notify(): void {
    listeners.forEach((listener) => listener());
}

/** What useSyncExternalStore needs to follow the toasts. */
export const toastStore = {
    subscribe(listener: Listener) {
        listeners.add(listener);
        return () => {
            listeners.delete(listener);
        };
    },
    // Must return the same array until it changes, or React re-renders forever
    getSnapshot: (): ReadonlyArray<ToastItem> => toasts,
};

function show(variant: ToastVariant, message: string): void {
    const item: ToastItem = { id: crypto.randomUUID(), variant, message };
    toasts = [...toasts, item].slice(-MAX_TOASTS);
    notify();
    setTimeout(() => dismiss(item.id), TOAST_DURATION_MS);
}

function dismiss(id: string): void {
    if (!toasts.some((item) => item.id === id)) return;
    toasts = toasts.filter((item) => item.id !== id);
    notify();
}

export const toast = {
    error: (message: string) => show(ToastVariant.Error, message),
    dismiss,
};