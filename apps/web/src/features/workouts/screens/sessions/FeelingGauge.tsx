import './feeling-gauge.css';

const SEGMENTS = Array.from({ length: 10 }, (_, index) => index + 1);

type FeelingGaugeProps = {
    /** 1 to 10, or null when none was given. */
    readonly feeling: number | null;
};

/** The feeling given at the end of a session, as 10 small segments. */
export default function FeelingGauge({ feeling }: FeelingGaugeProps) {
    const label = feeling === null ? 'No feeling given' : `Feeling ${feeling} out of 10`;

    return (
        <span className="feeling-gauge" role="img" aria-label={label}>
            {SEGMENTS.map((segment) => (
                <span key={segment} className={feeling !== null && segment <= feeling ? 'is-on' : undefined} />
            ))}
        </span>
    );
}
