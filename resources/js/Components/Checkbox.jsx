export default function Checkbox({ className = '', ...props }) {
    return (
        <input
            {...props}
            type="checkbox"
            className={
                'rounded border-border bg-dark text-primary shadow-sm focus:ring-primary focus:ring-offset-dark ' +
                className
            }
        />
    );
}
