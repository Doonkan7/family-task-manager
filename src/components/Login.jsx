/* jshint esversion: 9 */
/* jshint ignore: start */
import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '../lib/supabase';

// Новые UI-компоненты аутентификации
import AuthHeader from './auth/AuthHeader';
import InputField from './auth/InputField';
import PasswordField from './auth/PasswordField';
import SubmitButton from './auth/SubmitButton';
import AuthFooter from './auth/AuthFooter';

// React Icons
import { FaUser, FaChild, FaLink, FaQrcode, FaSignInAlt, FaRocket } from 'react-icons/fa';

export default function Login() {
  const MotionDiv = motion.div;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('parent');
  const [isLogin, setIsLogin] = useState(true);
  const [, setIsParent] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ show: false, text: '', type: 'success' });

  // Состояния для проверки email в реальном времени
  const [emailStatus, setEmailStatus] = useState('idle'); // idle | checking | available | taken | unknown
  const [emailError, setEmailError] = useState('');
  const debounceRef = useRef(null);

  const showToast = (text, type = 'success', timeout = 5000) => {
    setToast({ show: true, text, type });
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => setToast((t) => ({ ...t, show: false })), timeout);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setLoading(true);

    try {
      if (isLogin) {
        // Вход
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        if (error) throw error;
        setMessage('Успешный вход!');
      } else {
        // Регистрация
        // 1) Сначала регистрируем пользователя в Auth БЕЗ дополнительных данных (чтобы избежать DB errors от триггеров/RLS)
        const { error: authError } = await supabase.auth.signUp({
          email,
          password,
        })

        if (authError) throw authError

        // 2) Проверяем, активна ли сессия сразу (если подтверждение email отключено)
        const { data: sessionData } = await supabase.auth.getSession()
        const hasSession = !!sessionData?.session

        if (!hasSession) {
          // Нет активной сессии: дальнейшие операции с БД невозможны (RLS). Сообщим пользователю и завершим.
          setMessage(
            'Регистрация успешна! Проверьте email для подтверждения. После входа мы создадим для вас новую семью.'
          )
          showToast('Мы отправили вам письмо с подтверждением. Проверьте вашу почту.')
          return
        }

        // 3) Есть сессия: обновляем метаданные пользователя (role, phone)
        console.log('Login: setting role in metadata:', role)
        console.log('Login: current user metadata before update:')
        const { data: currentUser } = await supabase.auth.getUser()
        console.log('Login: current user metadata:', currentUser?.user?.user_metadata)

        const { error: metaErr } = await supabase.auth.updateUser({
          data: {
            role,
            phone: phone || null,
          },
        })
        if (metaErr) {
          console.error('Login: updateUser metadata error:', metaErr)
          throw metaErr
        }

        // Проверяем что метаданные обновились
        const { data: updatedUser } = await supabase.auth.getUser()
        console.log('Login: updated user metadata:', updatedUser?.user?.user_metadata)

        // 4) Создаем новую семью для пользователя
        const { data: newFamily, error: newFamilyError } = await supabase
          .from('families')
          .insert([{ family_name: `Семья ${email.split('@')[0]}` }])
          .select()
          .single()

        if (newFamilyError) throw newFamilyError
        const familyIdToUse = newFamily.family_id

        // Обновляем метаданные пользователя с family_id
        const { error: updateError } = await supabase.auth.updateUser({
          data: {
            role,
            family_id: familyIdToUse,
          },
        })

        if (updateError) throw updateError

        setMessage(
          'Регистрация успешна! Добро пожаловать в Family Task Manager!'
        )
        showToast('Регистрация успешна! Перенаправляем...')
        
        // Принудительно перезагружаем страницу для обновления состояния аутентификации
        setTimeout(() => {
          window.location.reload()
        }, 2000)
      }
    } catch (error) {
      setMessage(`Ошибка: ${error.message}`);
      showToast(`Ошибка: ${error.message}`, 'error');
      console.error('Ошибка регистрации:', error);
    } finally {
      setLoading(false);
    }
  };

  // Мягкая проверка доступности email при регистрации (не блокирует при ошибке RLS)
  useEffect(() => {
    if (!email || isLogin) {
      setEmailStatus('idle')
      setEmailError('')
      return
    }
    setEmailStatus('checking')
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      try {
        // Пытаемся найти email в пользовательской таблице
        const { data, error } = await supabase
          .from('users')
          .select('email')
          .eq('email', email)
          .maybeSingle()
        if (error) {
          // Если RLS не пускает — не блокируем регистрацию
          setEmailStatus('unknown')
          setEmailError('')
          return
        }
        if (data?.email) {
          setEmailStatus('taken')
          setEmailError('Email уже зарегистрирован')
        } else {
          setEmailStatus('available')
          setEmailError('')
        }
      } catch (_e) {
        setEmailStatus('unknown')
        setEmailError('')
      }
    }, 400)
    return () => debounceRef.current && clearTimeout(debounceRef.current)
  }, [email, isLogin])

  const handleForgotPassword = async () => {
    try {
      if (!email) {
        setEmailError('Укажите email для восстановления')
        return
      }
      setLoading(true)
      const redirectTo = `${window.location.origin}`
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo })
      if (error) throw error
      showToast('Мы отправили письмо для сброса пароля')
    } catch (err) {
      showToast(`Ошибка: ${err.message}`, 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-primary-bg flex items-center justify-center p-4">
      {toast.show && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-3 rounded-button text-white shadow-lg ${
            toast.type === 'success' ? 'bg-success-green' : 'bg-error-red'
          }`}
        >
          {toast.text}
        </motion.div>
      )}

      <MotionDiv
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="card w-full max-w-md mx-4"
      >
        {/* Header */}
        <div className="text-center mb-6">
          <motion.h1
            className="text-heading text-2xl font-bold text-text-black mb-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {isLogin ? 'Вход' : 'Регистрация'}
          </motion.h1>
          <motion.p
            className="text-body text-accent-gray-dark"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            {isLogin ? 'Добро пожаловать обратно!' : 'Создайте аккаунт для семьи'}
          </motion.p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <InputField
            id="email-input"
            label="EMAIL"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={() => { /* триггерим useEffect */ }}
            placeholder="example@email.com"
            disabled={loading}
            required
            icon="✉️"
            error={!isLogin ? emailError : ''}
          />

          <PasswordField
            id="password-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
            required
            showStrength={!isLogin}
          />

          {!isLogin && (
            <>
              <InputField
                id="phone-input"
                label="ТЕЛЕФОН (ОПЦИОНАЛЬНО)"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+7 (999) 123-45-67"
                disabled={loading}
                icon="📱"
              />

              {/* Role Selection Cards */}
              <div className="space-y-3">
                <label className="block text-body font-medium text-text-black text-center mb-4">
                  ВЫБЕРИТЕ СВОЮ РОЛЬ В СЕМЬЕ
                </label>

                <div className="grid grid-cols-1 gap-3">
                  {/* Parent Role Card */}
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`p-4 border-2 rounded-card cursor-pointer transition-all duration-200 ${
                      role === 'parent'
                        ? 'border-success-green bg-green-50 shadow-md'
                        : 'border-accent-gray bg-secondary-bg hover:border-success-green hover:bg-green-25'
                    }`}
                    onClick={() => {
                      setRole('parent')
                      setIsParent(true)
                    }}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <FaUser className={`text-xl ${role === 'parent' ? 'text-success-green' : 'text-accent-gray-dark'}`} />
                        <span className={`text-body font-semibold ${role === 'parent' ? 'text-success-green' : 'text-text-black'}`}>
                          Я РОДИТЕЛЬ
                        </span>
                      </div>
                      {role === 'parent' && (
                        <div className="w-5 h-5 bg-success-green rounded-full flex items-center justify-center">
                          <span className="text-white text-xs">✓</span>
                        </div>
                      )}
                    </div>
                    <p className="text-body text-sm text-accent-gray-dark leading-relaxed">
                      Создавайте задачи, управляйте наградами
                    </p>
                  </motion.div>

                  {/* Child Role Card */}
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`p-4 border-2 rounded-card cursor-pointer transition-all duration-200 ${
                      role === 'child'
                        ? 'border-success-green bg-green-50 shadow-md'
                        : 'border-accent-gray bg-secondary-bg hover:border-success-green hover:bg-green-25'
                    }`}
                    onClick={() => {
                      setRole('child')
                      setIsParent(false)
                    }}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <FaChild className={`text-xl ${role === 'child' ? 'text-success-green' : 'text-accent-gray-dark'}`} />
                        <span className={`text-body font-semibold ${role === 'child' ? 'text-success-green' : 'text-text-black'}`}>
                          Я РЕБЕНОК
                        </span>
                      </div>
                      {role === 'child' && (
                        <div className="w-5 h-5 bg-success-green rounded-full flex items-center justify-center">
                          <span className="text-white text-xs">✓</span>
                        </div>
                      )}
                    </div>
                    <p className="text-body text-sm text-accent-gray-dark leading-relaxed">
                      Выполняйте задачи, получайте награды
                    </p>
                  </motion.div>
                </div>

                {/* Invitation Options */}
                <div className="mt-6 pt-4 border-t border-accent-gray">
                  <p className="text-body text-sm text-accent-gray-dark text-center mb-4">
                    Пригласить членов семьи:
                  </p>
                  <div className="flex space-x-3">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex-1 btn btn-primary flex items-center justify-center space-x-2"
                    >
                      <FaLink className="text-sm" />
                      <span className="text-xs">Ссылка</span>
                    </motion.button>
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex-1 btn btn-primary flex items-center justify-center space-x-2"
                    >
                      <FaQrcode className="text-sm" />
                      <span className="text-xs">QR-код</span>
                    </motion.button>
                  </div>
                </div>
              </div>
            </>
          )}

          <SubmitButton loading={loading}>
            <div className="flex items-center justify-center space-x-2">
              {isLogin ? (
                <>
                  <FaSignInAlt />
                  <span>ВОЙТИ</span>
                </>
              ) : (
                <>
                  <FaRocket />
                  <span>НАЧАТЬ ПРИКЛЮЧЕНИЕ</span>
                </>
              )}
            </div>
          </SubmitButton>
        </form>

        {message && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mt-4 p-3 rounded-button text-center text-body ${
              message.includes('Ошибка')
                ? 'bg-red-50 text-error-red border border-error-red'
                : 'bg-green-50 text-success-green border border-success-green'
            }`}
          >
            {message}
          </motion.div>
        )}

        <AuthFooter
          isLogin={isLogin}
          onToggle={() => setIsLogin(!isLogin)}
          onForgot={handleForgotPassword}
        />
      </MotionDiv>
    </div>
  )
}