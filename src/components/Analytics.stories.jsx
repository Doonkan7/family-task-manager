/* Файл: src/components/Analytics.stories.jsx */
/* Назначение: Stories для компонента Analytics */
/* Демонстрирует аналитику с различными графиками и периодами */

import { useState } from 'react'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts'
import { FaDownload, FaChartBar, FaCalendarAlt } from 'react-icons/fa'

// Компонент для отображения аналитики
const AnalyticsDashboard = ({ selectedPeriod, familyData }) => {
  const [activeTab, setActiveTab] = useState('overview')

  const exportToPDF = () => {
    alert('Отчет экспортирован в PDF!')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 py-6">
            <div className="flex justify-between items-center">
              <h1 className="text-3xl font-pixel text-minecraft-green mb-2">
                📊 Аналитика семьи
              </h1>
              <div className="flex items-center space-x-4">
                <select
                  value={selectedPeriod}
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

        {/* Tabs */}
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="bg-white p-6 rounded-lg shadow mb-6">
            <div className="flex space-x-4 border-b">
              {[
                { id: 'overview', label: 'Обзор', icon: <FaChartBar /> },
                { id: 'progress', label: 'Прогресс', icon: <FaCalendarAlt /> },
                { id: 'categories', label: 'Категории', icon: '📊' }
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
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <div className="bg-white p-6 rounded-lg shadow text-center">
                    <div className="text-3xl mb-2">📊</div>
                    <div className="text-2xl font-bold">{familyData.familyStats.totalTasks}</div>
                    <div className="text-sm text-gray-600">Всего задач</div>
                  </div>

                  <div className="bg-white p-6 rounded-lg shadow text-center">
                    <div className="text-3xl mb-2">✅</div>
                    <div className="text-2xl font-bold text-green-600">{familyData.familyStats.completedTasks}</div>
                    <div className="text-sm text-gray-600">Выполнено</div>
                  </div>

                  <div className="bg-white p-6 rounded-lg shadow text-center">
                    <div className="text-3xl mb-2">⏰</div>
                    <div className="text-2xl font-bold text-blue-600">{familyData.familyStats.avgCompletionTime}</div>
                    <div className="text-sm text-gray-600">Среднее время</div>
                  </div>

                  <div className="bg-white p-6 rounded-lg shadow text-center">
                    <div className="text-3xl mb-2">🎁</div>
                    <div className="text-2xl font-bold text-purple-600">{familyData.familyStats.totalRewards}</div>
                    <div className="text-sm text-gray-600">Наград выдано</div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Progress Tab */}
            {activeTab === 'progress' && (
              <motion.div
                key="progress"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="grid grid-cols-1 lg:grid-cols-2 gap-8"
              >
                {/* Progress Chart */}
                <div className="bg-white p-6 rounded-lg shadow">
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
                </div>

                {/* Trends Chart */}
                <div className="bg-white p-6 rounded-lg shadow">
                  <h3 className="text-lg font-semibold mb-4">Тренды выполнения</h3>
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
                </div>
              </motion.div>
            )}

            {/* Categories Tab */}
            {activeTab === 'categories' && (
              <motion.div
                key="categories"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-white p-6 rounded-lg shadow"
              >
                <h3 className="text-lg font-semibold mb-4">Распределение по категориям</h3>
                <ResponsiveContainer width="100%" height={400}>
                  <PieChart>
                    <Pie
                      data={familyData.taskCategories}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={120}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {familyData.taskCategories.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={['#8884d8', '#82ca9d', '#ffc658', '#ff7300'][index % 4]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

// Mock данные для демонстрации
const mockFamilyData = {
  familyStats: {
    totalTasks: 157,
    completedTasks: 132,
    avgCompletionTime: '2.3 дня',
    activeChildren: 3,
    totalRewards: 45
  },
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
  ]
}

export default {
  title: 'Components/Analytics',
  component: AnalyticsDashboard,
  parameters: {
    docs: {
      description: {
        component: 'Панель аналитики с графиками прогресса, трендами и статистикой.'
      }
    }
  },
  argTypes: {
    selectedPeriod: {
      control: { type: 'select', options: ['week', 'month', 'year'] },
      description: 'Период анализа'
    },
    familyData: {
      control: 'object',
      description: 'Данные аналитики семьи'
    }
  }
}

// Аналитика по умолчанию
export const Default = {
  args: {
    selectedPeriod: 'week',
    familyData: mockFamilyData
  },
  render: (args) => <AnalyticsDashboard {...args} />
}

// Аналитика за месяц
export const MonthlyView = {
  args: {
    selectedPeriod: 'month',
    familyData: {
      ...mockFamilyData,
      familyStats: {
        ...mockFamilyData.familyStats,
        totalTasks: 450,
        completedTasks: 380,
        avgCompletionTime: '1.8 дня'
      }
    }
  },
  render: (args) => <AnalyticsDashboard {...args} />
}

// Аналитика с низкой активностью
export const LowActivity = {
  args: {
    selectedPeriod: 'week',
    familyData: {
      ...mockFamilyData,
      familyStats: {
        totalTasks: 25,
        completedTasks: 15,
        avgCompletionTime: '4.2 дня',
        activeChildren: 2,
        totalRewards: 8
      },
      childrenProgress: [
        { name: 'Ребенок 1', completed: 8, total: 15, percentage: 53 },
        { name: 'Ребенок 2', completed: 7, total: 10, percentage: 70 }
      ]
    }
  },
  render: (args) => <AnalyticsDashboard {...args} />
}

// Аналитика с высокой активностью
export const HighActivity = {
  args: {
    selectedPeriod: 'week',
    familyData: {
      ...mockFamilyData,
      familyStats: {
        totalTasks: 280,
        completedTasks: 245,
        avgCompletionTime: '1.1 дня',
        activeChildren: 4,
        totalRewards: 85
      },
      childrenProgress: [
        { name: 'Ребенок 1', completed: 65, total: 70, percentage: 93 },
        { name: 'Ребенок 2', completed: 58, total: 62, percentage: 94 },
        { name: 'Ребенок 3', completed: 72, total: 78, percentage: 92 },
        { name: 'Ребенок 4', completed: 50, total: 70, percentage: 71 }
      ]
    }
  },
  render: (args) => <AnalyticsDashboard {...args} />
}

// Аналитика за год
export const YearlyView = {
  args: {
    selectedPeriod: 'year',
    familyData: {
      ...mockFamilyData,
      familyStats: {
        totalTasks: 2100,
        completedTasks: 1850,
        avgCompletionTime: '2.1 дня',
        activeChildren: 3,
        totalRewards: 520
      }
    }
  },
  render: (args) => <AnalyticsDashboard {...args} />
}
