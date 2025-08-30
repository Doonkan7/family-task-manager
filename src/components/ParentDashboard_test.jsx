// =========================================
// МИНИМАЛЬНЫЙ ТЕСТ ParentDashboard
// =========================================

import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

function ParentDashboard() {
  const [testStatus, setTestStatus] = useState('loading')
  const [error, setError] = useState(null)

  useEffect(() => {
    // Простой тест подключения
    const testConnection = async () => {
      try {
        console.log('🧪 Простой тест подключения...')

        const { data, error } = await supabase.auth.getSession()

        if (error) {
          setError(`Ошибка аутентификации: ${error.message}`)
          setTestStatus('error')
        } else {
          setTestStatus('success')
          console.log('✅ Подключение работает!')
        }
      } catch (err) {
        setError(`Критическая ошибка: ${err.message}`)
        setTestStatus('error')
        console.error('❌ Ошибка:', err)
      }
    }

    testConnection()
  }, [])

  if (testStatus === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🔄</div>
          <p>Тестирую подключение...</p>
        </div>
      </div>
    )
  }

  if (testStatus === 'error') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <h2 className="text-xl font-bold text-red-600 mb-4">
            Ошибка загрузки
          </h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Перезагрузить
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl mb-4">✅</div>
        <h2 className="text-2xl font-bold text-green-600 mb-4">
          ParentDashboard загружен успешно!
        </h2>
        <p className="text-gray-600">
          Подключение к Supabase работает корректно
        </p>
      </div>
    </div>
  )
}

export default ParentDashboard
