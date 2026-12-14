export function Campo({
    label,
    name,
    type = 'text',
    required = true,
    defaultValue,
    minLength,
    maxLength,
    min,
    max,
    step
}) {
    return (
        <label className="form-label w-100">
            {label}
            <input
                className="form-control mt-1"
                name={name}
                type={type}
                required={required}
                defaultValue={defaultValue}
                minLength={minLength}
                maxLength={maxLength}
                min={min}
                max={max}
                step={step}
            />
        </label>
    );
}
