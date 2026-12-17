import { Icon } from '../icons';
import { MinusIcon, PlusIcon } from '../icons/library';
import './number-stepper.css';

type NumberStepperProps = {
    /** Shown before the value, and used to name the buttons for screen readers. */
    readonly label: string;
    readonly value: number;
    /** Called with the wanted value; the parent decides what to do with it. */
    readonly onChange: (next: number) => void;
    readonly step: number;
    readonly min?: number;
    readonly max?: number;
    readonly format?: (value: number) => string;
};

/** − value +, controlled by its parent. Knows nothing of saving: it only reports the wanted value. */
export default function NumberStepper({
    label,
    value,
    onChange,
    step,
    min = -Infinity,
    max = Infinity,
    format = String,
}: NumberStepperProps) {
    const name = label.toLowerCase();

    return (
        <div className="number-stepper" role="group" aria-label={label}>
            <button
                type="button"
                className="number-stepper-btn"
                onClick={() => onChange(Math.max(min, value - step))}
                disabled={value <= min}
                aria-label={`Decrease ${name}`}
            >
                <Icon icon={MinusIcon} size="sm" iconWeight="bold" />
            </button>
            {/* Announced on change, so a screen reader hears the new value after each press */}
            <output className="number-stepper-value" aria-live="polite">
                <span className="number-stepper-label">{label}</span>
                {format(value)}
            </output>
            <button
                type="button"
                className="number-stepper-btn"
                onClick={() => onChange(Math.min(max, value + step))}
                disabled={value >= max}
                aria-label={`Increase ${name}`}
            >
                <Icon icon={PlusIcon} size="sm" iconWeight="bold" />
            </button>
        </div>
    );
}
