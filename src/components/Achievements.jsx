/* Файл: src/components/Achievements.jsx */
/* Назначение: Система достижений и геймификации для детей */
/*
 * Основные функции:
 * - Отображение бейджей и достижений
 * - Уровни прогресса с XP
 * - Семейные соревнования
 * - Таблицы лидеров
 *
 * Зависимости:
 * - supabase для данных
 * - framer-motion для анимаций
 */

/* jshint esversion: 9 */
/* jshint ignore: start */
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import { FaTrophy, FaStar, FaMedal, FaCrown, FaFire, FaRocket } from 'react-icons/fa'

function Achievements() {
  const [user, setUser] = useState(null)
  const [achievements, setAchievements] = useState([])
  const [userStats, setUserStats] = useState(null)
  const [familyLeaderboard, setFamilyLeaderboard] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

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

        setUser(profile)
      } catch {
        setError('Ошибка авторизации')
      }
    }

    getCurrentUser()
  }, [])

  /**
   * Загрузка достижений и статистики
   */
  const loadAchievements = async () => {
    if (!user?.family_id) return

    try {
      // Mock достижения для демонстрации
      const mockAchievements = [
        {
          id: 1,
          title: 'Первый шаг',
          description: 'Выполнить первую задачу',
          icon: <FaStar className="text-yellow-500" />,
          unlocked: true,
          unlockedDate: '2024-01-15',
          category: 'basic'
        },
        {
          id: 2,
          title: 'Мастер уборки',
          description: 'Выполнить 10 задач по уборке',
          icon: <FaTrophy className="text-blue-500" />,
          unlocked: true,
          unlockedDate: '2024-02-01',
          category: 'skill'
        },
        {
          id: 3,
          title: 'Суперзвезда',
          description: 'Набрать 100 звезд',
          icon: <FaCrown className="text-purple-500" />,
          unlocked: false,
          progress: 75,
          total: 100,
          category: 'progress'
        },
        {
          id: 4,
          title: 'Огненный стрик',
          description: 'Выполнить задачи 7 дней подряд',
          icon: <FaFire className="text-red-500" />,
          unlocked: false,
          progress: 5,
          total: 7,
          category: 'streak'
        },
        {
          id: 5,
          title: 'Ракета прогресса',
          description: 'Достичь 10 уровня',
          icon: <FaRocket className="text-green-500" />,
          unlocked: false,
          progress: 7,
          total: 10,
          category: 'level'
        }
      ]

      const mockStats = {
        level: 7,
        xp: 1450,
        xpToNext: 550,
        totalTasks: 67,
        completedTasks: 62,
        currentStreak: 5,
        longestStreak: 12,
        totalStars: 145
      }

      const mockLeaderboard = [
        { name: 'Ребенок 1', level: 8, stars: 180, rank: 1 },
        { name: 'Ребенок 2', level: 7, stars: 145, rank: 2 },
        { name: 'Ребенок 3', level: 6, stars: 120, rank: 3 }
      ]

      setAchievements(mockAchievements)
      setUserStats(mockStats)
      setFamilyLeaderboard(mockLeaderboard)
    } catch (err) {
      console.error('Ошибка загрузки достижений:', err)
      setError('Ошибка загрузки данных достижений')
    }
  }

  /**
   * Загрузка данных при изменении пользователя
   */
  useEffect(() => {
    if (user) {
      loadAchievements()
      setLoading(false)
    }
  }, [user])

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
        <div className="text-center">
          <div className="text-6xl mb-4 animate-spin">🏆</div>
          <p className="text-gray-600">Загружаем достижения...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto">
        {/* Заголовок */}
        <div className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 py-6">
            <h1 className="text-3xl font-pixel text-minecraft-green mb-2">
              🏆 Достижения и уровни
            </h1>
            <p className="text-gray-600">
              Следи за своим прогрессом и зарабатывай награды!
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-6">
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

          {/* Статистика пользователя */}
          {userStats && (
            <motion.div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="bg-white p-6 rounded-lg shadow text-center">
                <div className="text-3xl mb-2">⭐</div>
                <div className="text-2xl font-bold text-minecraft-green">{userStats.level}</div>
                <div className="text-sm text-gray-600">Уровень</div>
                <div className="mt-2 bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-minecraft-green h-2 rounded-full"
                    style={{ width: `${(userStats.xp / (userStats.xp + userStats.xpToNext)) * 100}%` }}
                  ></div>
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {userStats.xp}/{userStats.xp + userStats.xpToNext} XP
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow text-center">
                <div className="text-3xl mb-2">📊</div>
                <div className="text-2xl font-bold">{userStats.completedTasks}</div>
                <div className="text-sm text-gray-600">Выполнено задач</div>
                <div className="text-xs text-gray-500 mt-2">
                  из {userStats.totalTasks} всего
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow text-center">
                <div className="text-3xl mb-2">🔥</div>
                <div className="text-2xl font-bold text-red-500">{userStats.currentStreak}</div>
                <div className="text-sm text-gray-600">Дней подряд</div>
                <div className="text-xs text-gray-500 mt-2">
                  Рекорд: {userStats.longestStreak}
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow text-center">
                <div className="text-3xl mb-2">💎</div>
                <div className="text-2xl font-bold text-yellow-500">{userStats.totalStars}</div>
                <div className="text-sm text-gray-600">Звезд заработано</div>
              </div>
            </motion.div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Достижения */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-4">🎖️ Достижения</h3>
                <div className="grid grid-cols-1 gap-4">
                  {achievements.map(achievement => (
                    <motion.div
                      key={achievement.id}
                      className={`p-4 rounded-lg border-2 ${
                        achievement.unlocked
                          ? 'bg-green-50 border-green-200'
                          : 'bg-gray-50 border-gray-200'
                      }`}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: achievement.id * 0.1 }}
                    >
                      <div className="flex items-center space-x-4">
                        <div className="text-2xl">
                          {achievement.icon}
                        </div>
                        <div className="flex-1">
                          <h4 className={`font-semibold ${
                            achievement.unlocked ? 'text-green-800' : 'text-gray-600'
                          }`}>
                            {achievement.title}
                          </h4>
                          <p className="text-sm text-gray-600">{achievement.description}</p>
                          {achievement.unlocked && achievement.unlockedDate && (
                            <p className="text-xs text-green-600 mt-1">
                              Получено: {new Date(achievement.unlockedDate).toLocaleDateString('ru-RU')}
                            </p>
                          )}
                          {!achievement.unlocked && achievement.progress && (
                            <div className="mt-2">
                              <div className="flex justify-between text-xs text-gray-600 mb-1">
                                <span>Прогресс</span>
                                <span>{achievement.progress}/{achievement.total}</span>
                              </div>
                              <div className="bg-gray-200 rounded-full h-2">
                                <div
                                  className="bg-minecraft-green h-2 rounded-full"
                                  style={{ width: `${(achievement.progress / achievement.total) * 100}%` }}
                                ></div>
                              </div>
                            </div>
                          )}
                        </div>
                        {achievement.unlocked && (
                          <div className="text-green-500">
                            <FaMedal size={24} />
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Таблица лидеров */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-4">🏅 Семейный рейтинг</h3>
                <div className="space-y-3">
                  {familyLeaderboard.map((member, index) => (
                    <motion.div
                      key={index}
                      className={`flex items-center justify-between p-3 rounded-lg ${
                        index === 0 ? 'bg-yellow-50 border border-yellow-200' :
                        index === 1 ? 'bg-gray-50 border border-gray-200' :
                        index === 2 ? 'bg-orange-50 border border-orange-200' :
                        'bg-white border border-gray-200'
                      }`}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <div className="flex items-center space-x-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                          index === 0 ? 'bg-yellow-500 text-white' :
                          index === 1 ? 'bg-gray-400 text-white' :
                          index === 2 ? 'bg-orange-500 text-white' :
                          'bg-blue-500 text-white'
                        }`}>
                          {member.rank}
                        </div>
                        <div>
                          <div className="font-semibold">{member.name}</div>
                          <div className="text-sm text-gray-600">Уровень {member.level}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-minecraft-green">{member.stars} ⭐</div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Семейные челленджи */}
                <div className="mt-6">
                  <h4 className="font-semibold mb-3">🎯 Активные челленджи</h4>
                  <div className="space-y-2">
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="font-medium">Уборщик недели</div>
                      <div className="text-sm text-gray-600">Кто выполнит больше всего задач по уборке</div>
                      <div className="mt-2 bg-blue-200 rounded-full h-2">
                        <div className="bg-blue-500 h-2 rounded-full" style={{ width: '60%' }}></div>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">Осталось 3 дня</div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Achievements
/* jshint ignore: end */
