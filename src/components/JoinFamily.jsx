/* Файл: src/components/JoinFamily.jsx */
/* Назначение: Страница присоединения к семье по приглашению */
/* Обрабатывает ссылки вида /join/{inviteCode} */

/* jshint esversion: 9 */
/* jshint ignore: start */
import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import { useParams, useNavigate } from 'react-router-dom'
import { FaUsers, FaCheck, FaExclamationTriangle, FaArrowLeft } from 'react-icons/fa'

function JoinFamily() {
  const { inviteCode } = useParams()
  const navigate = useNavigate()
  const [family, setFamily] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [joining, setJoining] = useState(false)
  const [joined, setJoined] = useState(false)
  const [user, setUser] = useState(null)

  // Используем useCallback, чтобы корректно указывать зависимость в useEffect
  const checkUserAndFamily = useCallback(async () => {
    try {
      // Проверяем авторизацию пользователя
      const { data: userData } = await supabase.auth.getUser()
      const currentUser = userData?.user

      if (!currentUser) {
        setError('Необходимо войти в систему для присоединения к семье')
        setLoading(false)
        return
      }

      setUser(currentUser)

      // Нормализуем и валидируем код (ожидаем 8 символов HEX [A-F0-9])
      const code = String(inviteCode || '').trim().toUpperCase()
      const isValid = /^[A-F0-9]{8}$/.test(code)
      if (!isValid) {
        setError('Недействительный код приглашения')
        setLoading(false)
        return
      }

      // Проверяем валидность кода приглашения через безопасный RPC
      const { data: familyData, error: familyError } = await supabase
        .rpc('get_family_by_invite', { p_invite_code: code })

      if (familyError || !familyData || familyData.length === 0) {
        setError('Недействительный код приглашения')
        setLoading(false)
        return
      }

      const fam = Array.isArray(familyData) ? familyData[0] : familyData
      // Проверяем, не состоит ли пользователь уже в этой семье
      const { data: existingMember } = await supabase
        .from('users')
        .select('family_id')
        .eq('id', currentUser.id)
        .single()

      if (existingMember?.family_id === fam.family_id) {
        setError('Вы уже состоите в этой семье')
        setLoading(false)
        return
      }

      setFamily(fam)
      setLoading(false)
    } catch (err) {
      console.error('Ошибка проверки:', err)
      setError('Произошла ошибка при проверке приглашения')
      setLoading(false)
    }
  }, [inviteCode])

  useEffect(() => {
    checkUserAndFamily()
  }, [checkUserAndFamily])

  const joinFamily = async () => {
    if (!family || !user) return

    setJoining(true)
    setError('')

    try {
      // Присоединяемся к семье через безопасный RPC
      const code = String(inviteCode || '').trim().toUpperCase()
      const { error: updateError } = await supabase
        .rpc('join_family_by_invite', { p_invite_code: code })

      if (updateError) {
        console.error('Ошибка присоединения:', updateError)
        setError('Ошибка при присоединении к семье')
        return
      }

      setJoined(true)

      // Перенаправляем на основную страницу через 3 секунды
      setTimeout(() => {
        navigate('/')
      }, 3000)

    } catch (err) {
      console.error('Неожиданная ошибка:', err)
      setError('Неожиданная ошибка при присоединении')
    } finally {
      setJoining(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <motion.div
          className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8 text-center"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div className="text-4xl mb-4">🔄</div>
          <h2 className="text-xl font-pixel text-gray-900 mb-2">
            Проверяем приглашение...
          </h2>
          <p className="text-gray-600">
            Пожалуйста, подождите
          </p>
        </motion.div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-100 flex items-center justify-center p-4">
        <motion.div
          className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8 text-center"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div className="text-4xl mb-4">❌</div>
          <h2 className="text-xl font-pixel text-gray-900 mb-2">
            Ошибка приглашения
          </h2>
          <p className="text-gray-600 mb-6">
            {error}
          </p>
          <button
            onClick={() => navigate('/')}
            className="flex items-center space-x-2 mx-auto px-6 py-3 bg-minecraft-green text-white rounded-lg hover:bg-green-600 transition-colors"
          >
            <FaArrowLeft />
            <span>Вернуться на главную</span>
          </button>
        </motion.div>
      </div>
    )
  }

  if (joined) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
        <motion.div
          className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8 text-center"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div className="text-4xl mb-4">🎉</div>
          <h2 className="text-xl font-pixel text-gray-900 mb-2">
            Добро пожаловать в семью!
          </h2>
          <p className="text-gray-600 mb-6">
            Вы успешно присоединились к семье "{family.family_name}"
          </p>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-green-800">
              <FaCheck className="inline mr-2" />
              Перенаправление на главную страницу через несколько секунд...
            </p>
          </div>
          <button
            onClick={() => navigate('/')}
            className="w-full px-6 py-3 bg-minecraft-green text-white rounded-lg hover:bg-green-600 transition-colors"
          >
            Перейти сейчас
          </button>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <motion.div
        className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <div className="text-center mb-8">
          <div className="text-4xl mb-4">👨‍👩‍👧‍👦</div>
          <h2 className="text-2xl font-pixel text-gray-900 mb-2">
            Присоединиться к семье
          </h2>
          <p className="text-gray-600">
            Вас пригласили в семью!
          </p>
        </div>

        {/* Информация о семье */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-center space-x-3 mb-3">
            <FaUsers className="text-blue-600" />
            <span className="font-semibold text-blue-900">Семья</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {family.family_name}
          </h3>
          <p className="text-sm text-gray-600">
            Код приглашения: <strong>{inviteCode}</strong>
          </p>
        </div>

        {/* Информация о пользователе */}
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
          <p className="text-sm text-gray-600 mb-2">
            Вы войдете как:
          </p>
          <p className="font-medium text-gray-900">
            {user?.email}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Роль: {user?.user_metadata?.role === 'parent' ? 'Родитель' : 'Ребенок'}
          </p>
        </div>

        {/* Кнопки действий */}
        <div className="flex space-x-3">
          <button
            onClick={() => navigate('/')}
            className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            disabled={joining}
          >
            Отмена
          </button>
          <button
            onClick={joinFamily}
            disabled={joining}
            className="flex-1 px-6 py-3 bg-minecraft-green text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {joining ? 'Присоединение...' : 'Присоединиться'}
          </button>
        </div>

        {/* Предупреждение */}
        <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-start space-x-2">
            <FaExclamationTriangle className="text-yellow-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-yellow-800 mb-1">
                Важная информация
              </p>
              <p className="text-xs text-yellow-700">
                После присоединения к семье вы получите доступ ко всем семейным задачам и сможете взаимодействовать с другими членами семьи.
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default JoinFamily
