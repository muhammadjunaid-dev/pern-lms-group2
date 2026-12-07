/**
 * Standard surface card matching the locked slate/white design system.
 */
function Card({
  children,
  title,
  subtitle,
  headerAction,
  className = '',
  padding = true,
}) {
  const hasHeader = title || subtitle || headerAction;

  return (
    <div
      className={`bg-white border border-slate-200 rounded-xl shadow-sm ${
        padding ? 'p-6' : ''
      } ${className}`}
    >
      {hasHeader && (
        <div
          className={`flex items-start justify-between gap-4 ${
            padding ? 'mb-4' : 'px-6 pt-6 pb-4'
          }`}
        >
          <div>
            {title && (
              <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
            )}
            {subtitle && (
              <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
            )}
          </div>
          {headerAction && <div>{headerAction}</div>}
        </div>
      )}
      {children}
    </div>
  );
}

export default Card;
