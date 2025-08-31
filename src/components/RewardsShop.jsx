/* 
 * Файл: src/components/RewardsShop.jsx
 * Назначение: Магазин наград для детей - просмотр и обмен наград
 * 
 * Основные функции:
 * - Просмотр доступных наград семьи
 * - Отображение текущего баланса ребенка
 * - Возможность обмена наград
 * - Фильтрация по категориям
 * - История покупок
 * 
 * Зависимости:
 * - supabase для работы с БД
 * - framer-motion для анимаций
 * - react-hooks для состояния
 * 
 * Связанные таблицы БД:
 * - rewards (доступные награды)
 * - user_balances (баланс ребенка)
 * - history (логирование покупок)
 */

/* jshint esversion: 9 */
/* jshint ignore: start */
import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { supabase } from '../lib/supabase'
import React from 'react'


// Константы категорий наград
const REWARD_CATEGORIES = {
  toy: { label: 'Игрушки', icon: '🧸', color: 'bg-purple-100 text-purple-800' },
  activity: { label: 'Активности', icon: '🎯', color: 'bg-blue-100 text-blue-800' },
  privilege: { label: 'Привилегии', icon: '👑', color: 'bg-yellow-100 text-yellow-800' },
  treat: { label: 'Угощения', icon: '🍬', color: 'bg-pink-100 text-pink-800' },
  general: { label: 'Общее', icon: '⭐', color: 'bg-green-100 text-green-800' }
}

function RewardsShop() {
  const [rewards, setRewards] = useState([])
  const [userBalance, setUserBalance] = useState({ stars: 0, money: 0, screen_time: 0 })
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [purchaseLoading, setPurchaseLoading] = useState(null)

  /**
   * Получение данных пользователя
   */
  useEffect(() => {
    const getCurrentUser = async () => {
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser()
        if (!authUser) return

        const { data: profile, error: profileError } = await supabase
          .from('users')
          .select('*')
          .eq('id', authUser.id)
          .single()

        if (profileError) {
          setError('Ошибка загрузки профиля')
          return
        }

        // Проверяем что пользователь ребенок
        if (profile.role !== 'child') {
          setError('Этот раздел доступен только для детей')
          return
        }

        setUser(profile)
      } catch {
        setError('Ошибка авторизации')
      }
    }

    getCurrentUser()
  }, [])

  /**
   * Загрузка наград и баланса
   */
  const loadData = useCallback(async () => {
    if (!user?.family_id || !user?.id) return

    try {
      // Загрузка доступных наград семьи
      const { data: rewardsData, error: rewardsError } = await supabase
        .from('rewards')
        .select('*')
        .eq('family_id', user.family_id)
        .eq('is_active', true)
        .order('created_at', { ascending: false })

      if (rewardsError) {
        console.error('Ошибка загрузки наград:', rewardsError)
        setError('Ошибка загрузки наград')
        return
      }

      setRewards(rewardsData || [])

      // Загрузка баланса пользователя
      const { data: balanceData, error: balanceError } = await supabase
        .from('user_balances')
        .select('*')
        .eq('user_id', user.id)
        .single()

      if (balanceError) {
        console.error('Ошибка загрузки баланса:', balanceError)
        // Не показываем ошибку, просто используем нулевые значения
      }

      setUserBalance(balanceData || { stars: 0, money: 0, screen_time: 0 })

    } catch (err) {
      console.error('Ошибка загрузки данных:', err)
      setError('Ошибка подключения к базе данных')
    }
  }, [user])

  /**
   * Загрузка данных при изменении пользователя
   */
  useEffect(() => {
    if (user) {
      loadData()
      setLoading(false)
    }
  }, [user, loadData])

  /**
   * Функция покупки награды
   */
  const purchaseReward = async (rewardId) => {
    setPurchaseLoading(rewardId)

    try {
      const reward = rewards.find(r => r.id === rewardId)
      if (!reward) return

      // Проверяем достаточно ли средств
      const hasEnoughStars = userBalance.total_stars >= reward.cost_stars
      const hasEnoughMoney = userBalance.total_money >= reward.cost_money

      if (!hasEnoughStars || !hasEnoughMoney) {
        setError('Недостаточно средств для покупки этой награды')
        return
      }

      // Создаем запись о покупке в истории
      const { error: purchaseError } = await supabase
        .from('history')
        .insert([{
          user_id: user.id,
          family_id: user.family_id,
          transaction_type: 'reward_purchase',
          stars_change: -reward.cost_stars,
          money_change: -reward.cost_money,
          reward_id: reward.id,
          description: `Покупка награды: ${reward.title}`
        }])

      if (purchaseError) {
        console.error('Ошибка покупки:', purchaseError)
        setError('Ошибка при покупке награды')
        return
      }

      // Обновляем баланс
      await loadData()

      alert(`🎉 Поздравляем! Вы успешно купили "${reward.title}"`)
      setError(null)

    } catch (err) {
      console.error('Ошибка покупки:', err)
      setError('Ошибка подключения к базе данных')
    } finally {
      setPurchaseLoading(null)
    }
  }

  /**
   * Фильтрация наград по категории
   */
  const filteredRewards = selectedCategory === 'all'
    ? rewards
    : rewards.filter(reward => reward.category === selectedCategory)

  /**
   * Проверка возможности покупки
   */
  const canAffordReward = (reward) => {
    return userBalance.total_stars >= reward.cost_stars &&
           userBalance.total_money >= reward.cost_money
  }

  if (error && !user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md mx-auto text-center">
          <div className="text-6xl mb-4">🚫</div>
          <h2 className="text-2xl font-pixel text-red-600 mb-4">
            Доступ запрещен
          </h2>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md mx-auto text-center">
          <div className="text-6xl mb-4 animate-spin">🛒</div>
          <p className="text-gray-600">Загружаем магазин наград...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto">
        {/* Заголовок */}
        <div className="bg-white shadow-sm">
          <div className="max-w-6xl mx-auto px-4 py-6">
            <h1 className="text-3xl font-pixel text-minecraft-green mb-2">
              🛒 Магазин наград
            </h1>
            <p className="text-gray-600">
              Обменяй заработанные звездочки на крутые награды!
            </p>
          </div>
        </div>

        {/* Баланс пользователя */}
        <div className="bg-white border-b">
          <div className="max-w-6xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Твой баланс:</h2>
              <div className="flex space-x-4">
                <div className="flex items-center bg-yellow-100 px-3 py-1 rounded-full">
                  <span className="text-yellow-800 font-semibold">⭐ {userBalance.total_stars || 0}</span>
                </div>
                <div className="flex items-center bg-green-100 px-3 py-1 rounded-full">
                  <span className="text-green-800 font-semibold">💰 {userBalance.total_money || 0}₽</span>
                </div>
                <div className="flex items-center bg-blue-100 px-3 py-1 rounded-full">
                  <span className="text-blue-800 font-semibold">🎮 {userBalance.total_screen_time || 0}мин</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Фильтры по категориям */}
        <div className="bg-white border-b">
          <div className="max-w-6xl mx-auto px-4 py-4">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedCategory === 'all'
                    ? 'bg-minecraft-green text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Все награды
              </button>
              {Object.entries(REWARD_CATEGORIES).map(([key, category]) => (
                <button
                  key={key}
                  onClick={() => setSelectedCategory(key)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    selectedCategory === key
                      ? 'bg-minecraft-green text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {category.icon} {category.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Список наград */}
        <div className="max-w-6xl mx-auto px-4 py-6">
          {error && (
            <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
              <button
                onClick={() => setError(null)}
                className="ml-2 text-red-500 hover:text-red-700"
              >
                ✕
              </button>
            </div>
          )}

          {filteredRewards.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🎁</div>
              <h3 className="text-xl font-pixel text-minecraft-green mb-2">
                {selectedCategory === 'all' ? 'Наград пока нет' : 'В этой категории наград нет'}
              </h3>
              <p className="text-gray-600">
                {selectedCategory === 'all'
                  ? 'Родители еще не добавили награды в магазин'
                  : 'Попробуй выбрать другую категорию'
                }
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence>
                {filteredRewards.map(reward => {
                  const category = REWARD_CATEGORIES[reward.category] || REWARD_CATEGORIES.general
                  const canAfford = canAffordReward(reward)
                  const isPurchasing = purchaseLoading === reward.id

                  return (
                    <motion.div
                      key={reward.id}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className={`bg-white rounded-lg shadow-lg border-2 overflow-hidden ${
                        canAfford ? 'border-green-200' : 'border-gray-200'
                      }`}
                    >
                      {/* Заголовок награды */}
                      <div className="p-4 bg-gradient-to-r from-minecraft-green to-green-500 text-white">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-lg font-semibold">{reward.title}</h3>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${category.color}`}>
                            {category.icon}
                          </span>
                        </div>
                        <p className="text-sm opacity-90">{reward.description}</p>
                      </div>

                      {/* Стоимость */}
                      <div className="p-4">
                        <div className="text-sm text-gray-600 mb-3">Стоимость:</div>
                        <div className="flex items-center space-x-2 mb-4">
                          {reward.cost_stars > 0 && (
                            <div className="flex items-center bg-yellow-100 px-2 py-1 rounded">
                              <span className="text-yellow-800 text-sm">⭐ {reward.cost_stars}</span>
                            </div>
                          )}
                          {reward.cost_money > 0 && (
                            <div className="flex items-center bg-green-100 px-2 py-1 rounded">
                              <span className="text-green-800 text-sm">💰 {reward.cost_money}₽</span>
                            </div>
                          )}
                        </div>

                        {/* Кнопка покупки */}
                        <button
                          onClick={() => purchaseReward(reward.id)}
                          disabled={!canAfford || isPurchasing}
                          className={`w-full py-2 px-4 rounded-lg font-semibold transition-colors ${
                            canAfford
                              ? 'bg-minecraft-green text-white hover:bg-green-600 disabled:opacity-50'
                              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          }`}
                        >
                          {isPurchasing ? '🔄 Покупаем...' :
                           canAfford ? '🛒 Купить награду' : '❌ Недостаточно средств'}
                        </button>
                      </div>
                    </motion.div>
                  )
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default RewardsShop
/* jshint ignore: end */
