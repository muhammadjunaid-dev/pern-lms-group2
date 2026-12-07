/**
 * Reusable form input with label, accessible error state, and clean focus ring.
 */
function Input({
  label,
  id,
  name,
  type = 'text',
  error,
  helperText,
  className = '',
  ...props
}) {
  const inputId = id || name;

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-sm font-medium text-slate-900"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        name={name}
        type={type}
        className={`w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
          error
            ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
            : 'border-slate-300 focus:border-indigo-600 focus:ring-indigo-600/20'
        } disabled:bg-slate-100 disabled:text-slate-500 ${className}`}
        {...props}
      />
      {error ? (
        <p className="mt-1 text-xs font-medium text-rose-600">{error}</p>
      ) : (
        helperText && <p className="mt-1 text-xs text-slate-600">{helperText}</p>
      )}
    </div>
  );
}

export default Input;
