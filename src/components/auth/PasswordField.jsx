/* jshint esversion: 9 */
/* jshint ignore: start */
import { useState, memo } from 'react'
import { FaEye, FaEyeSlash, FaLock } from 'react-icons/fa'

function PasswordField({ id = 'password', label = 'ПАРОЛЬ', value, onChange, disabled, placeholder = '••••••••', onBlur, required, showStrength = true }) {
  const [show, setShow] = useState(false)

  const calcStrength = (pwd) => {
    let score = 0
    if (!pwd) return 0
    if (pwd.length >= 8) score++
    if (/[A-ZА-Я]/.test(pwd)) score++
    if (/[a-zа-я]/.test(pwd)) score++
    if (/\d/.test(pwd)) score++
    if (/[^\w\s]/.test(pwd)) score++
    return Math.min(score, 5)
  }

  const strength = calcStrength(value)
  const strengthColors = ['bg-gray-300','bg-red-500','bg-orange-500','bg-yellow-500','bg-green-500','bg-emerald-600']
  const strengthText = ['','Очень слабый','Слабый','Средний','Хороший','Сильный']

  return (
    <div className="relative">
      <label htmlFor={id} className="block text-body font-semibold text-text-black mb-2">{label}</label>
      <div className="flex items-center gap-3">
        <FaLock className="text-accent-gray-dark text-lg select-none" aria-hidden />
        <input
          id={id}
          type={show ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          disabled={disabled}
          required={required}
          placeholder={placeholder}
          className="flex-1 px-4 py-3 border border-accent-gray bg-secondary-bg text-text-black text-body rounded-card focus:outline-none focus:ring-2 focus:ring-success-green focus:border-success-green transition-all duration-200"
        />
        <button
          type="button"
          onClick={() => setShow(!show)}
          className="p-2 text-accent-gray-dark hover:text-text-black focus:outline-none transition-colors disabled:opacity-50"
          disabled={disabled}
          aria-label={show ? 'Скрыть пароль' : 'Показать пароль'}
        >
          {show ? <FaEyeSlash className="text-lg" /> : <FaEye className="text-lg" />}
        </button>
      </div>

      {showStrength && (
        <div className="mt-3">
          <div className="flex gap-1" aria-hidden>
            {[0,1,2,3,4].map((i) => (
              <div key={i} className={`h-2 flex-1 rounded-full ${i < strength ? strengthColors[strength] : 'bg-accent-gray'}`}></div>
            ))}
          </div>
          {value && (
            <div className="mt-2 text-body text-sm text-accent-gray-dark">
              Сложность: {strengthText[strength]}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default memo(PasswordField)
