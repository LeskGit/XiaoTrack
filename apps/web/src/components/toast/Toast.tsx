import { Icon, IconButton } from '../icons';
import { AlertIcon, PlusIcon } from '../icons/library';
import { toast, type ToastItem } from './toastStore';

type ToastProps = {
    readonly item: ToastItem;
};

export default function Toast({ item }: ToastProps) {
    return (
        // role="alert": screen readers read an error out as soon as it appears
        <div role="alert" className={`toast toast-${item.variant}`}>
            <Icon icon={AlertIcon} size="sm" className="toast-icon box-content" />
            <p className="flex-1 text-body text-ink">{item.message}</p>
            <IconButton
                icon={PlusIcon}
                size="sm"
                className="rotate-45"
                onClick={() => toast.dismiss(item.id)}
                ariaLabel="Dismiss"
                classNameBtn="btn btn-ghost btn-icon shrink-0"
            />
        </div>
    );
}
