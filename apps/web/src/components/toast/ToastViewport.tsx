import { useSyncExternalStore } from 'react';
import Toast from './Toast';
import { toastStore } from './toastStore';
import './toast.css';

/** Shows the current toasts. Mounted once, at the root of the app. */
export default function ToastViewport() {
    const toasts = useSyncExternalStore(toastStore.subscribe, toastStore.getSnapshot);

    return (
        <section aria-label="Notifications" className="toast-viewport">
            {toasts.map((item) => <Toast key={item.id} item={item} />)}
        </section>
    );
}
