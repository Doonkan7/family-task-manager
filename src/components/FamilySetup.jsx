/* Файл: src/components/FamilySetup.jsx */
/* Назначение: Компонент для создания или присоединения к семье */
/* jshint esversion: 9 */
/* jshint ignore: start */

import { useState } from 'react'
import { motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import { FaPlus, FaUsers, FaHome, FaCheck } from 'react-icons/fa'

function FamilySetup({ user, onFamilyCreated }) {
  const [mode, setMode] = useState('choice') // 'choice', 'create', 'join'
  const [familyName, setFamilyName] = useState('')
  const [inviteCode, setInviteCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const createFamily = async () => {
    if (!familyName.trim()) {
      setError('Введите название семьи')
      return
    }

    setLoading(true)
    setError('')

    try {
      // Создаем запись семьи
      const { data: familyData, error: familyError } = await supabase
        .from('families')
        .insert([{
          family_name: familyName.trim(),
          created_by: user.id,
          invite_code: Math.random().toString(36).substring(2, 8).toUpperCase()
        }])
        .select()
        .single()

      if (familyError) {
        console.error('Ошибка создания семьи:', familyError)
        setError('Ошибка создания семьи: ' + familyError.message)
        return
      }

      // Обновляем профиль пользователя
      const { error: profileError } = await supabase
        .from('users')
        .update({
          family_id: familyData.id,
          role: 'parent' // Убеждаемся что роль родителя
        })
        .eq('id', user.id)

      if (profileError) {
        console.error('Ошибка обновления профиля:', profileError)
        setError('Ошибка обновления профиля: ' + profileError.message)
        return
      }

      console.log('Семья создана:', familyData)
      alert(`🎉 Семья "${familyName}" создана! Код приглашения: ${familyData.invite_code}`)

      if (onFamilyCreated) {
        onFamilyCreated(familyData)
      }

      // Перезагружаем страницу для применения изменений
      window.location.reload()

    } catch (err) {
      console.error('Неожиданная ошибка:', err)
      setError('Неожиданная ошибка при создании семьи')
    } finally {
      setLoading(false)
    }
  }

  const joinFamily = async () => {
    if (!inviteCode.trim()) {
      setError('Введите код приглашения')
      return
    }

    setLoading(true)
    setError('')

    try {
      // Ищем семью по коду приглашения
      const { data: familyData, error: familyError } = await supabase
        .from('families')
        .select('*')
        .eq('invite_code', inviteCode.trim().toUpperCase())
        .single()

      if (familyError || !familyData) {
        setError('Семья с таким кодом приглашения не найдена')
        return
      }

      // Обновляем профиль пользователя
      const { error: profileError } = await supabase
        .from('users')
        .update({
          family_id: familyData.id,
          role: user.user_metadata?.role || 'child'
        })
        .eq('id', user.id)

      if (profileError) {
        console.error('Ошибка обновления профиля:', profileError)
        setError('Ошибка присоединения к семье: ' + profileError.message)
        return
      }

      console.log('Присоединились к семье:', familyData)
      alert(`🎉 Вы присоединились к семье "${familyData.family_name}"!`)

      if (onFamilyCreated) {
        onFamilyCreated(familyData)
      }

      // Перезагружаем страницу для применения изменений
      window.location.reload()

    } catch (err) {
      console.error('Неожиданная ошибка:', err)
      setError('Неожиданная ошибка при присоединении к семье')
    } finally {
      setLoading(false)
    }
  }

  if (mode === 'choice') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8 text-center"
        >
          <div className="text-6xl mb-6">👨‍👩‍👧‍👦</div>
          <h2 className="text-2xl font-pixel text-gray-900 mb-4">
            Настройка семьи
          </h2>
          <p className="text-gray-600 mb-8 leading-relaxed">
            Для начала работы нужно создать семью или присоединиться к существующей
          </p>

          <div className="space-y-4">
            <motion.button
              onClick={() => setMode('create')}
              className="w-full flex items-center justify-center space-x-3 px-6 py-4 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <FaPlus />
              <span>Создать новую семью</span>
            </motion.button>

            <motion.button
              onClick={() => setMode('join')}
              className="w-full flex items-center justify-center space-x-3 px-6 py-4 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <FaUsers />
              <span>Присоединиться к семье</span>
            </motion.button>
          </div>
        </motion.div>
      </div>
    )
  }

  if (mode === 'create') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8"
        >
          <div className="text-center mb-8">
            <div className="text-4xl mb-4">🏠</div>
            <h2 className="text-2xl font-pixel text-gray-900 mb-2">
              Создать семью
            </h2>
            <p className="text-gray-600">
              Придумайте название для вашей семьи
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
              {error}
            </div>
          )}

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Название семьи *
              </label>
              <input
                type="text"
                value={familyName}
                onChange={(e) => setFamilyName(e.target.value)}
                placeholder="Например: Семья Иванова"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={loading}
              />
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => setMode('choice')}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                disabled={loading}
              >
                Назад
              </button>
              <button
                onClick={createFamily}
                disabled={loading || !familyName.trim()}
                className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Создание...' : 'Создать'}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    )
  }

  if (mode === 'join') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8"
        >
          <div className="text-center mb-8">
            <div className="text-4xl mb-4">🚪</div>
            <h2 className="text-2xl font-pixel text-gray-900 mb-2">
              Присоединиться к семье
            </h2>
            <p className="text-gray-600">
              Введите код приглашения от главы семьи
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
              {error}
            </div>
          )}

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Код приглашения *
              </label>
              <input
                type="text"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                placeholder="Например: ABC123"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-center font-mono text-lg tracking-wider"
                disabled={loading}
                maxLength={6}
              />
              <p className="text-xs text-gray-500 mt-2 text-center">
                Код состоит из 6 символов
              </p>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => setMode('choice')}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                disabled={loading}
              >
                Назад
              </button>
              <button
                onClick={joinFamily}
                disabled={loading || inviteCode.length !== 6}
                className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Присоединение...' : 'Присоединиться'}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    )
  }

  return null
}

export default FamilySetup
