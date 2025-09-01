/* Файл: src/components/Admin.stories.jsx */
/* Назначение: Stories для компонента Admin */
/* Демонстрирует административную панель с различными вкладками */

import { useState } from 'react'
import { motion } from 'framer-motion'
import { FaUsers, FaShieldAlt, FaCog, FaChartLine, FaSearch, FaBan, FaCheck } from 'react-icons/fa'

// Компонент для демонстрации админ панели
const AdminPanel = ({ activeTab, searchTerm, onTabChange, onSearchChange }) => {
  // Mock данные
  const mockStats = {
    families: 7,
    users: 15,
    logs: 45
  }

  const mockFamilies = [
    {
      family_id: 'fam-001',
      family_name: 'Семья Иванова',
      member_count: 4,
      active_tasks: 12,
      status: 'active'
    },
    {
      family_id: 'fam-002',
      family_name: 'Семья Петрова',
      member_count: 3,
      active_tasks: 8,
      status: 'active'
    },
    {
      family_id: 'fam-003',
      family_name: 'Семья Сидорова',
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
      verified: true
    },
    {
      id: 'usr-002',
      email: 'child1@example.com',
      role: 'child',
      family_id: 'fam-001',
      verified: true
    },
    {
      id: 'usr-003',
      email: 'parent2@example.com',
      role: 'parent',
      family_id: 'fam-002',
      verified: true
    }
  ]

  const filteredFamilies = mockFamilies.filter(family =>
    family.family_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    family.family_id.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const filteredUsers = mockUsers.filter(user =>
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.id.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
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
          {/* Tabs */}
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
                  onClick={() => onTabChange(tab.id)}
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

            {/* Search */}
            <div className="mt-4 flex items-center">
              <FaSearch className="text-gray-400 mr-2" />
              <input
                type="text"
                placeholder="Поиск по семьям, пользователям..."
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-minecraft-green"
              />
            </div>
          </div>

          {/* Content */}
          <AnimatePresence mode="wait">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-white p-6 rounded-lg shadow text-center">
                    <div className="text-3xl mb-2">👨‍👩‍👧‍👦</div>
                    <div className="text-2xl font-bold">{mockStats.families}</div>
                    <div className="text-sm text-gray-600">Всего семей</div>
                  </div>

                  <div className="bg-white p-6 rounded-lg shadow text-center">
                    <div className="text-3xl mb-2">👥</div>
                    <div className="text-2xl font-bold">{mockStats.users}</div>
                    <div className="text-sm text-gray-600">Всего пользователей</div>
                  </div>

                  <div className="bg-white p-6 rounded-lg shadow text-center">
                    <div className="text-3xl mb-2">📊</div>
                    <div className="text-2xl font-bold">{mockStats.logs}</div>
                    <div className="text-sm text-gray-600">Записей в логе</div>
                  </div>

                  <div className="bg-white p-6 rounded-lg shadow text-center">
                    <div className="text-3xl mb-2">⚡</div>
                    <div className="text-2xl font-bold text-green-500">99.9%</div>
                    <div className="text-sm text-gray-600">Uptime системы</div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Families Tab */}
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
                                onClick={() => alert(`${family.status === 'active' ? 'Приостановлена' : 'Активирована'} семья ${family.family_id}`)}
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

            {/* Users Tab */}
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
                                onClick={() => alert(`Заблокирован пользователь ${user.id}`)}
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

            {/* Settings Tab */}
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

export default {
  title: 'Components/Admin',
  component: AdminPanel,
  parameters: {
    docs: {
      description: {
        component: 'Административная панель для управления системой, семьями и пользователями.'
      }
    }
  },
  argTypes: {
    activeTab: {
      control: { type: 'select', options: ['overview', 'families', 'users', 'settings'] },
      description: 'Активная вкладка админ панели'
    },
    searchTerm: {
      control: 'text',
      description: 'Поисковый запрос'
    }
  }
}

// Админ панель по умолчанию
export const Default = {
  args: {
    activeTab: 'overview',
    searchTerm: ''
  },
  render: (args) => {
    const [activeTab, setActiveTab] = useState(args.activeTab)
    const [searchTerm, setSearchTerm] = useState(args.searchTerm)

    return (
      <AdminPanel
        activeTab={activeTab}
        searchTerm={searchTerm}
        onTabChange={setActiveTab}
        onSearchChange={setSearchTerm}
      />
    )
  }
}

// Вкладка семей
export const FamiliesTab = {
  args: {
    activeTab: 'families',
    searchTerm: ''
  },
  render: (args) => {
    const [activeTab, setActiveTab] = useState(args.activeTab)
    const [searchTerm, setSearchTerm] = useState(args.searchTerm)

    return (
      <AdminPanel
        activeTab={activeTab}
        searchTerm={searchTerm}
        onTabChange={setActiveTab}
        onSearchChange={setSearchTerm}
      />
    )
  }
}

// Вкладка пользователей
export const UsersTab = {
  args: {
    activeTab: 'users',
    searchTerm: ''
  },
  render: (args) => {
    const [activeTab, setActiveTab] = useState(args.activeTab)
    const [searchTerm, setSearchTerm] = useState(args.searchTerm)

    return (
      <AdminPanel
        activeTab={activeTab}
        searchTerm={searchTerm}
        onTabChange={setActiveTab}
        onSearchChange={setSearchTerm}
      />
    )
  }
}

// Вкладка настроек
export const SettingsTab = {
  args: {
    activeTab: 'settings',
    searchTerm: ''
  },
  render: (args) => {
    const [activeTab, setActiveTab] = useState(args.activeTab)
    const [searchTerm, setSearchTerm] = useState(args.searchTerm)

    return (
      <AdminPanel
        activeTab={activeTab}
        searchTerm={searchTerm}
        onTabChange={setActiveTab}
        onSearchChange={setSearchTerm}
      />
    )
  }
}

// Админ панель с поиском
export const WithSearch = {
  args: {
    activeTab: 'families',
    searchTerm: 'Иванова'
  },
  render: (args) => {
    const [activeTab, setActiveTab] = useState(args.activeTab)
    const [searchTerm, setSearchTerm] = useState(args.searchTerm)

    return (
      <AdminPanel
        activeTab={activeTab}
        searchTerm={searchTerm}
        onTabChange={setActiveTab}
        onSearchChange={setSearchTerm}
      />
    )
  }
}
