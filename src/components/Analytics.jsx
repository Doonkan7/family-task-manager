/* Файл: src/components/Analytics.jsx */
/* Назначение: Аналитика и отчеты для родителей - графики прогресса детей, семейная статистика */
/*
 * Основные функции:
 * - Графики прогресса детей по задачам
 * - Статистика выполнения задач семьей
 * - Анализ трендов
 * - Экспорт отчетов в PDF
 *
 * Зависимости:
 * - recharts для графиков
 * - jspdf для экспорта PDF
 * - supabase для данных
 */

/* jshint esversion: 9 */
/* jshint ignore: start */
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts'
import { FaDownload, FaChartBar, FaCalendarAlt } from 'react-icons/fa'
import jsPDF from 'jspdf'

function Analytics() {
  const [user, setUser] = useState(null)
  const [familyData, setFamilyData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedPeriod, setSelectedPeriod] = useState('week') // 'week', 'month', 'year'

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

        if (profile.role !== 'parent') {
          setError('Этот раздел доступен только родителям')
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
   * Загрузка аналитических данных
   */
  const loadAnalyticsData = async () => {
    if (!user?.family_id) return

    try {
      // Mock данные для демонстрации
      // В реальном приложении данные загружаются из БД
      const mockData = {
        childrenProgress: [
          { name: 'Ребенок 1', completed: 15, total: 20, percentage: 75 },
          { name: 'Ребенок 2', completed: 12, total: 18, percentage: 67 },
          { name: 'Ребенок 3', completed: 18, total: 22, percentage: 82 }
        ],
        weeklyTrends: [
          { day: 'Пн', completed: 5, created: 7 },
          { day: 'Вт', completed: 8, created: 6 },
          { day: 'Ср', completed: 6, created: 9 },
          { day: 'Чт', completed: 10, created: 5 },
          { day: 'Пт', completed: 7, created: 8 },
          { day: 'Сб', completed: 4, created: 3 },
          { day: 'Вс', completed: 2, created: 4 }
        ],
        taskCategories: [
          { name: 'Уборка', value: 35, color: '#8884d8' },
          { name: 'Учеба', value: 25, color: '#82ca9d' },
          { name: 'Спорт', value: 20, color: '#ffc658' },
          { name: 'Другое', value: 20, color: '#ff7300' }
        ],
        familyStats: {
          totalTasks: 157,
          completedTasks: 132,
          avgCompletionTime: '2.3 дня',
          activeChildren: 3,
          totalRewards: 45
        }
      }

      setFamilyData(mockData)
    } catch (err) {
      console.error('Ошибка загрузки аналитики:', err)
      setError('Ошибка загрузки данных аналитики')
    }
  }

  /**
   * Загрузка данных при изменении пользователя
   */
  useEffect(() => {
    if (user) {
      loadAnalyticsData()
      setLoading(false)
    }
  }, [user])

  /**
   * Экспорт отчета в PDF
   */
  const exportToPDF = () => {
    const doc = new jsPDF()
    
    doc.setFontSize(20)
    doc.text('Семейная аналитика - Family Task Manager', 20, 30)
    
    doc.setFontSize(12)
    doc.text(`Отчет за период: ${selectedPeriod === 'week' ? 'Неделя' : selectedPeriod === 'month' ? 'Месяц' : 'Год'}`, 20, 50)
    doc.text(`Дата генерации: ${new Date().toLocaleDateString('ru-RU')}`, 20, 60)
    
    if (familyData) {
      doc.text('Общая статистика семьи:', 20, 80)
      doc.text(`Всего задач: ${familyData.familyStats.totalTasks}`, 30, 90)
      doc.text(`Выполнено задач: ${familyData.familyStats.completedTasks}`, 30, 100)
      doc.text(`Среднее время выполнения: ${familyData.familyStats.avgCompletionTime}`, 30, 110)
      doc.text(`Активных детей: ${familyData.familyStats.activeChildren}`, 30, 120)
      doc.text(`Выдано наград: ${familyData.familyStats.totalRewards}`, 30, 130)
    }
    
    doc.save('family-analytics-report.pdf')
    alert('Отчет экспортирован в PDF!')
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
        <div className="text-center">
          <div className="text-6xl mb-4 animate-spin">📊</div>
          <p className="text-gray-600">Загружаем аналитику...</p>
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
            <div className="flex justify-between items-center">
              <h1 className="text-3xl font-pixel text-minecraft-green mb-2">
                📊 Аналитика семьи
              </h1>
              <div className="flex items-center space-x-4">
                <select
                  value={selectedPeriod}
                  onChange={(e) => setSelectedPeriod(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-minecraft-green"
                >
                  <option value="week">Неделя</option>
                  <option value="month">Месяц</option>
                  <option value="year">Год</option>
                </select>
                <button
                  onClick={exportToPDF}
                  className="flex items-center px-4 py-2 bg-minecraft-green text-white rounded-md hover:bg-green-600 transition-colors"
                >
                  <FaDownload className="mr-2" />
                  Экспорт PDF
                </button>
              </div>
            </div>
            <p className="text-gray-600">
              Статистика выполнения задач и прогресса детей
            </p>
          </div>
        </div>

        {/* Общая статистика */}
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

          {familyData && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-white p-6 rounded-lg shadow">
                <div className="flex items-center">
                  <FaChartBar className="text-blue-500 text-2xl mr-3" />
                  <div>
                    <p className="text-sm text-gray-600">Всего задач</p>
                    <p className="text-2xl font-bold">{familyData.familyStats.totalTasks}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow">
                <div className="flex items-center">
                  <div className="text-green-500 text-2xl mr-3">✅</div>
                  <div>
                    <p className="text-sm text-gray-600">Выполнено</p>
                    <p className="text-2xl font-bold">{familyData.familyStats.completedTasks}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow">
                <div className="flex items-center">
                  <FaCalendarAlt className="text-purple-500 text-2xl mr-3" />
                  <div>
                    <p className="text-sm text-gray-600">Среднее время</p>
                    <p className="text-2xl font-bold">{familyData.familyStats.avgCompletionTime}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow">
                <div className="flex items-center">
                  <div className="text-yellow-500 text-2xl mr-3">🎁</div>
                  <div>
                    <p className="text-sm text-gray-600">Наград выдано</p>
                    <p className="text-2xl font-bold">{familyData.familyStats.totalRewards}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Графики */}
          {familyData && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Прогресс детей */}
              <motion.div
                className="bg-white p-6 rounded-lg shadow"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <h3 className="text-lg font-semibold mb-4">Прогресс детей</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={familyData.childrenProgress}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="completed" fill="#8884d8" name="Выполнено" />
                    <Bar dataKey="total" fill="#82ca9d" name="Всего" />
                  </BarChart>
                </ResponsiveContainer>
              </motion.div>

              {/* Тренды выполнения */}
              <motion.div
                className="bg-white p-6 rounded-lg shadow"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <h3 className="text-lg font-semibold mb-4">Тренды выполнения задач</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={familyData.weeklyTrends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="completed" stroke="#8884d8" name="Выполнено" />
                    <Line type="monotone" dataKey="created" stroke="#82ca9d" name="Создано" />
                  </LineChart>
                </ResponsiveContainer>
              </motion.div>

              {/* Распределение по категориям */}
              <motion.div
                className="bg-white p-6 rounded-lg shadow"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <h3 className="text-lg font-semibold mb-4">Распределение задач по категориям</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={familyData.taskCategories}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {familyData.taskCategories.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </motion.div>

              {/* Детальная статистика */}
              <motion.div
                className="bg-white p-6 rounded-lg shadow"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <h3 className="text-lg font-semibold mb-4">Детальная статистика</h3>
                <div className="space-y-4">
                  {familyData.childrenProgress.map((child, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="font-medium">{child.name}</span>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-600">
                          {child.completed}/{child.total}
                        </span>
                        <div className="w-20 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-minecraft-green h-2 rounded-full"
                            style={{ width: `${child.percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium">{child.percentage}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Analytics
/* jshint ignore: end */
