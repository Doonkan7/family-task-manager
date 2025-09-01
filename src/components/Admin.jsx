/* Файл: src/components/Admin.jsx */
/* Назначение: Административная панель для управления системой */
/*
 * Основные функции:
 * - Просмотр всех семей и пользователей
 * - Модерация контента
 * - Системные настройки
 * - Логирование и мониторинг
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
import { FaUsers, FaShieldAlt, FaCog, FaChartLine, FaSearch, FaBan, FaCheck, FaTimes } from 'react-icons/fa'

function Admin() {
  const [user, setUser] = useState(null)
  const [activeTab, setActiveTab] = useState('overview')
  const [families, setFamilies] = useState([])
  const [users, setUsers] = useState([])
  const [systemLogs, setSystemLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')

  /**
   * Получение данных пользователя и проверка прав администратора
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

        if (profile.role !== 'admin') {
          setError('Доступ запрещен. Этот раздел доступен только администраторам.')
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
   * Загрузка административных данных
   */
  const loadAdminData = async () => {
    if (!user) return

    try {
      // Mock данные для демонстрации административных функций
      const mockFamilies = [
        {
          family_id: 'fam-001',
          family_name: 'Семья Иванова',
          created_at: '2024-01-15',
          member_count: 4,
          active_tasks: 12,
          status: 'active'
        },
        {
          family_id: 'fam-002',
          family_name: 'Семья Петрова',
          created_at: '2024-02-20',
          member_count: 3,
          active_tasks: 8,
          status: 'active'
        },
        {
          family_id: 'fam-003',
          family_name: 'Семья Сидорова',
          created_at: '2024-03-10',
          member_count: 5,
          active_tasks: 15,
          status: 'suspended'
        }
      ]

      const mockUsers = [
        {
          id: 'usr-001',
          email: 'parent1@example.com',
          role: 'parent',
          family_id: 'fam-001',
          verified: true,
          created_at: '2024-01-15'
        },
        {
          id: 'usr-002',
          email: 'child1@example.com',
          role: 'child',
          family_id: 'fam-001',
          verified: true,
          created_at: '2024-01-15'
        },
        {
          id: 'usr-003',
          email: 'parent2@example.com',
          role: 'parent',
          family_id: 'fam-002',
          verified: true,
          created_at: '2024-02-20'
        }
      ]

      const mockLogs = [
        {
          id: 'log-001',
          timestamp: '2024-09-01T10:30:00Z',
          action: 'user_login',
          user_id: 'usr-001',
          details: 'Пользователь вошел в систему'
        },
        {
          id: 'log-002',
          timestamp: '2024-09-01T10:25:00Z',
          action: 'task_completed',
          user_id: 'usr-002',
          details: 'Задача "Убрать комнату" выполнена'
        },
        {
          id: 'log-003',
          timestamp: '2024-09-01T10:20:00Z',
          action: 'family_created',
          user_id: 'usr-003',
          details: 'Создана новая семья'
        }
      ]

      setFamilies(mockFamilies)
      setUsers(mockUsers)
      setSystemLogs(mockLogs)
    } catch (err) {
      console.error('Ошибка загрузки административных данных:', err)
      setError('Ошибка загрузки данных')
    }
  }

  /**
   * Загрузка данных при изменении пользователя
   */
  useEffect(() => {
    if (user) {
      loadAdminData()
      setLoading(false)
    }
  }, [user])

  /**
   * Фильтрация семей по поисковому запросу
   */
  const filteredFamilies = families.filter(family =>
    family.family_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    family.family_id.toLowerCase().includes(searchTerm.toLowerCase())
  )

  /**
   * Фильтрация пользователей по поисковому запросу
   */
  const filteredUsers = users.filter(user =>
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.id.toLowerCase().includes(searchTerm.toLowerCase())
  )

  /**
   * Модерация семьи (приостановка/активация)
   */
  const moderateFamily = async (familyId, action) => {
    try {
      // В реальном приложении здесь будет обновление статуса семьи
      alert(`${action === 'suspend' ? 'Приостановлена' : 'Активирована'} семья ${familyId}`)
      await loadAdminData()
    } catch (error) {
      console.error('Ошибка модерации семьи:', error)
      setError('Ошибка при модерации семьи')
    }
  }

  /**
   * Модерация пользователя
   */
  const moderateUser = async (userId, action) => {
    try {
      // В реальном приложении здесь будет обновление статуса пользователя
      alert(`${action === 'ban' ? 'Заблокирован' : 'Разблокирован'} пользователь ${userId}`)
      await loadAdminData()
    } catch (error) {
      console.error('Ошибка модерации пользователя:', error)
      setError('Ошибка при модерации пользователя')
    }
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
          <div className="text-6xl mb-4 animate-spin">⚙️</div>
          <p className="text-gray-600">Загружаем административную панель...</p>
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
              ⚙️ Административная панель
            </h1>
            <p className="text-gray-600">
              Управление системой и модерация контента
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-6">
          {/* Вкладки админ панели */}
          <div className="bg-white p-6 rounded-lg shadow mb-6">
            <div className="flex space-x-4 border-b">
              {[
                { id: 'overview', label: 'Обзор', icon: <FaChartLine /> },
                { id: 'families', label: 'Семьи', icon: <FaUsers /> },
                { id: 'users', label: 'Пользователи', icon: <FaShieldAlt /> },
                { id: 'settings', label: 'Настройки', icon: <FaCog /> }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center px-4 py-2 rounded-t-lg transition-colors ${
                    activeTab === tab.id
                      ? 'bg-minecraft-green text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {tab.icon}
                  <span className="ml-2">{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Поиск */}
            <div className="mt-4 flex items-center">
              <FaSearch className="text-gray-400 mr-2" />
              <input
                type="text"
                placeholder="Поиск по семьям, пользователям..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-minecraft-green"
              />
            </div>
          </div>

          {/* Содержимое вкладок */}
          <AnimatePresence mode="wait">
            {/* Вкладка: Обзор */}
            {activeTab === 'overview' && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
              >
                <div className="bg-white p-6 rounded-lg shadow text-center">
                  <div className="text-3xl mb-2">👨‍👩‍👧‍👦</div>
                  <div className="text-2xl font-bold">{families.length}</div>
                  <div className="text-sm text-gray-600">Всего семей</div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow text-center">
                  <div className="text-3xl mb-2">👥</div>
                  <div className="text-2xl font-bold">{users.length}</div>
                  <div className="text-sm text-gray-600">Всего пользователей</div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow text-center">
                  <div className="text-3xl mb-2">📊</div>
                  <div className="text-2xl font-bold">{systemLogs.length}</div>
                  <div className="text-sm text-gray-600">Записей в логе</div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow text-center">
                  <div className="text-3xl mb-2">⚡</div>
                  <div className="text-2xl font-bold text-green-500">99.9%</div>
                  <div className="text-sm text-gray-600">Uptime системы</div>
                </div>
              </motion.div>
            )}

            {/* Вкладка: Семьи */}
            {activeTab === 'families' && (
              <motion.div
                key="families"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <div className="bg-white rounded-lg shadow overflow-hidden">
                  <div className="p-6 border-b">
                    <h3 className="text-lg font-semibold">Управление семьями</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            ID семьи
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Название
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Участники
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Задачи
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Статус
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Действия
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {filteredFamilies.map(family => (
                          <tr key={family.family_id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                              {family.family_id}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {family.family_name}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {family.member_count}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {family.active_tasks}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                family.status === 'active'
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-red-100 text-red-800'
                              }`}>
                                {family.status === 'active' ? 'Активна' : 'Приостановлена'}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <button
                                onClick={() => moderateFamily(family.family_id, family.status === 'active' ? 'suspend' : 'activate')}
                                className={`px-3 py-1 rounded text-xs font-medium ${
                                  family.status === 'active'
                                    ? 'bg-red-100 text-red-800 hover:bg-red-200'
                                    : 'bg-green-100 text-green-800 hover:bg-green-200'
                                }`}
                              >
                                {family.status === 'active' ? 'Приостановить' : 'Активировать'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Вкладка: Пользователи */}
            {activeTab === 'users' && (
              <motion.div
                key="users"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <div className="bg-white rounded-lg shadow overflow-hidden">
                  <div className="p-6 border-b">
                    <h3 className="text-lg font-semibold">Управление пользователями</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            ID
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Email
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Роль
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Семья
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Статус
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Действия
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {filteredUsers.map(user => (
                          <tr key={user.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                              {user.id}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {user.email}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {user.role}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {user.family_id}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                user.verified
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-yellow-100 text-yellow-800'
                              }`}>
                                {user.verified ? 'Верифицирован' : 'Не верифицирован'}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <button
                                onClick={() => moderateUser(user.id, 'ban')}
                                className="px-3 py-1 bg-red-100 text-red-800 rounded text-xs font-medium hover:bg-red-200"
                              >
                                Заблокировать
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Вкладка: Настройки */}
            {activeTab === 'settings' && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <div className="bg-white p-6 rounded-lg shadow">
                  <h3 className="text-lg font-semibold mb-4">Системные настройки</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded">
                      <div>
                        <div className="font-medium">Максимальное количество семей</div>
                        <div className="text-sm text-gray-600">Ограничение на количество активных семей</div>
                      </div>
                      <input
                        type="number"
                        defaultValue="1000"
                        className="px-3 py-2 border border-gray-300 rounded-md w-24"
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded">
                      <div>
                        <div className="font-medium">Время сессии (часы)</div>
                        <div className="text-sm text-gray-600">Максимальное время активной сессии</div>
                      </div>
                      <input
                        type="number"
                        defaultValue="24"
                        className="px-3 py-2 border border-gray-300 rounded-md w-24"
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded">
                      <div>
                        <div className="font-medium">Уведомления об ошибках</div>
                        <div className="text-sm text-gray-600">Отправлять email при системных ошибках</div>
                      </div>
                      <input
                        type="checkbox"
                        defaultChecked
                        className="w-5 h-5 text-minecraft-green"
                      />
                    </div>

                    <div className="mt-6">
                      <button className="px-6 py-2 bg-minecraft-green text-white rounded-md hover:bg-green-600 transition-colors">
                        Сохранить настройки
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

export default Admin
/* jshint ignore: end */
