/* jshint esversion: 9 */
/* jshint ignore: start */
import { memo } from 'react'

function InputField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  disabled,
  icon,
  autoComplete,
  error,
  onBlur,
  required,
}) {
  return (
    <div className="relative">
      {label && (
        <label htmlFor={id} className="block text-body font-semibold text-text-black mb-2">
          {label}
        </label>
      )}
      <div className="flex items-center gap-3">
        {icon && (
          <div className="text-accent-gray-dark text-lg select-none" aria-hidden>
            {icon}
          </div>
        )}
        <input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          required={required}
          className={`flex-1 px-4 py-3 border bg-secondary-bg text-text-black text-body rounded-card focus:outline-none focus:ring-2 focus:ring-success-green transition-all duration-200 ${
            error
              ? 'border-error-red focus:border-error-red'
              : 'border-accent-gray focus:border-success-green'
          }`}
        />
      </div>
      {error && (
        <div className="mt-2 text-body text-sm text-error-red">
          {error}
        </div>
      )}
    </div>
  )
}

export default memo(InputField)
