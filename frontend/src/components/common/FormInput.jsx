import React from 'react';

export default function FormInput({
  label,
  error,
  register,
  name,
  type = 'text',
  as = 'input',
  options = [],
  className = '',
  helperText,
  ...props
}) {
  const inputProps = register ? register(name) : { name };
  const baseClass = `w-full rounded-xl border px-3.5 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 transition-colors focus:outline-none focus:ring-2 ${
    error
      ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20 bg-red-50/30'
      : 'border-zinc-300 focus:border-orange-500 focus:ring-orange-500/20 bg-white'
  } ${className}`;

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={name} className="block text-sm font-semibold text-zinc-700">
          {label}
        </label>
      )}

      {as === 'textarea' ? (
        <textarea id={name} rows={3} className={baseClass} {...inputProps} {...props} />
      ) : as === 'select' ? (
        <select id={name} className={baseClass} {...inputProps} {...props}>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : (
        <input id={name} type={type} className={baseClass} {...inputProps} {...props} />
      )}

      {helperText && !error && <p className="text-xs text-zinc-500">{helperText}</p>}
      {error && <p className="text-xs font-medium text-red-600">{error.message || error}</p>}
    </div>
  );
}
