/* Файл: src/components/RewardsShop.stories.jsx */
/* Назначение: Stories для компонента RewardsShop */
/* Демонстрирует магазин наград с различными категориями и состояниями */

import { useState } from 'react'
import { motion } from 'framer-motion'
import { FaStar, FaCoins, FaShoppingCart, FaFilter } from 'react-icons/fa'

// Mock компонент элемента награды
const MockRewardItem = ({ reward, userBalance, onPurchase }) => {
  const canAfford = () => {
    return userBalance.stars >= reward.cost_stars &&
           userBalance.money >= reward.cost_money
  }

  const handlePurchase = () => {
    if (!canAfford()) return
    alert(`🎉 Награда "${reward.title}" куплена!`)
  }

  const getCategoryIcon = (category) => {
    const icons = {
      toy: '🧸',
      activity: '🎯',
      privilege: '👑',
      treat: '🍬',
      general: '⭐'
    }
    return icons[category] || '🎁'
  }

  const getCategoryColor = (category) => {
    const colors = {
      toy: 'border-purple-200 bg-purple-50',
      activity: 'border-blue-200 bg-blue-50',
      privilege: 'border-yellow-200 bg-yellow-50',
      treat: 'border-pink-200 bg-pink-50',
      general: 'border-green-200 bg-green-50'
    }
    return colors[category] || 'border-gray-200 bg-gray-50'
  }

  return (
    <motion.div
      className={`p-4 rounded-lg border-2 ${getCategoryColor(reward.category)} shadow-sm`}
      whileHover={{ scale: 1.02 }}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className="text-2xl">
            {getCategoryIcon(reward.category)}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 text-lg">{reward.title}</h3>
            <p className="text-sm text-gray-600">{reward.description}</p>
          </div>
        </div>
      </div>

      {/* Стоимость */}
      <div className="mb-4">
        <div className="text-sm font-medium text-gray-700 mb-2">Стоимость:</div>
        <div className="flex flex-wrap gap-2">
          {reward.cost_stars > 0 && (
            <div className="flex items-center space-x-1 bg-yellow-100 px-2 py-1 rounded">
              <FaStar className="text-yellow-600 text-xs" />
              <span className="text-sm font-medium">{reward.cost_stars}</span>
            </div>
          )}
          {reward.cost_money > 0 && (
            <div className="flex items-center space-x-1 bg-green-100 px-2 py-1 rounded">
              <FaCoins className="text-green-600 text-xs" />
              <span className="text-sm font-medium">{reward.cost_money}₽</span>
            </div>
          )}
        </div>
      </div>

      {/* Кнопка покупки */}
      <button
        onClick={handlePurchase}
        disabled={!canAfford()}
        className={`w-full flex items-center justify-center space-x-2 py-2 px-4 rounded-md transition-colors ${
          canAfford()
            ? 'bg-minecraft-green text-white hover:bg-green-600'
            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
        }`}
      >
        <FaShoppingCart className="text-sm" />
        <span>{canAfford() ? 'Купить' : 'Недостаточно средств'}</span>
      </button>
    </motion.div>
  )
}

// Основной компонент магазина наград
const RewardsShop = ({ rewards, userBalance, selectedCategory, onCategoryChange }) => {
  const categories = [
    { id: 'all', label: 'Все', icon: '🎁' },
    { id: 'toy', label: 'Игрушки', icon: '🧸' },
    { id: 'activity', label: 'Активности', icon: '🎯' },
    { id: 'privilege', label: 'Привилегии', icon: '👑' },
    { id: 'treat', label: 'Угощения', icon: '🍬' },
    { id: 'general', label: 'Общее', icon: '⭐' }
  ]

  const filteredRewards = selectedCategory === 'all'
    ? rewards
    : rewards.filter(reward => reward.category === selectedCategory)

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-4">
        {/* Header */}
        <div className="bg-white shadow-sm rounded-lg mb-6">
          <div className="px-6 py-4">
            <h1 className="text-3xl font-pixel text-minecraft-green mb-2">🛒 Магазин наград</h1>
            <p className="text-gray-600">Обменивайте звезды и деньги на призы!</p>
          </div>
        </div>

        {/* Balance */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg shadow text-center">
            <div className="text-2xl mb-2">⭐</div>
            <div className="text-xl font-bold text-yellow-600">{userBalance.stars}</div>
            <div className="text-sm text-gray-600">Звезд</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow text-center">
            <div className="text-2xl mb-2">💰</div>
            <div className="text-xl font-bold text-green-600">{userBalance.money}₽</div>
            <div className="text-sm text-gray-600">Денег</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow text-center">
            <div className="text-2xl mb-2">⏰</div>
            <div className="text-xl font-bold text-blue-600">{userBalance.screen_time}мин</div>
            <div className="text-sm text-gray-600">Экранного времени</div>
          </div>
        </div>

        {/* Categories */}
        <div className="bg-white p-4 rounded-lg shadow mb-6">
          <div className="flex items-center space-x-2 mb-4">
            <FaFilter className="text-gray-500" />
            <span className="font-medium text-gray-700">Категории:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map(category => (
              <motion.button
                key={category.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onCategoryChange(category.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                  selectedCategory === category.id
                    ? 'bg-minecraft-green text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <span>{category.icon}</span>
                <span>{category.label}</span>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Rewards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRewards.map(reward => (
            <MockRewardItem
              key={reward.id}
              reward={reward}
              userBalance={userBalance}
            />
          ))}
        </div>

        {filteredRewards.length === 0 && (
          <div className="text-center py-12">
            <div className="text-4xl mb-4">🎁</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Наград в этой категории пока нет
            </h3>
            <p className="text-gray-600">
              Проверьте другие категории или обратитесь к родителям
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

// Mock данные
const mockRewards = [
  {
    id: 'reward-1',
    title: 'Мороженое',
    description: 'Большое мороженое в рожке',
    category: 'treat',
    cost_stars: 15,
    cost_money: 0
  },
  {
    id: 'reward-2',
    title: 'Новая игрушка',
    description: 'Мягкая игрушка на выбор',
    category: 'toy',
    cost_stars: 0,
    cost_money: 50
  },
  {
    id: 'reward-3',
    title: 'Поход в кино',
    description: 'Билет в кино на детский фильм',
    category: 'activity',
    cost_stars: 25,
    cost_money: 30
  },
  {
    id: 'reward-4',
    title: 'Дополнительное время экрана',
    description: '30 минут дополнительного времени на планшете',
    category: 'privilege',
    cost_stars: 20,
    cost_money: 0
  },
  {
    id: 'reward-5',
    title: 'Похвала от родителей',
    description: 'Особая похвала и объятия от мамы и папы',
    category: 'general',
    cost_stars: 5,
    cost_money: 0
  }
]

export default {
  title: 'Components/RewardsShop',
  component: RewardsShop,
  parameters: {
    docs: {
      description: {
        component: 'Магазин наград с фильтрацией по категориям и отображением баланса пользователя.'
      }
    }
  },
  argTypes: {
    rewards: {
      control: 'object',
      description: 'Массив доступных наград'
    },
    userBalance: {
      control: 'object',
      description: 'Баланс пользователя (stars, money, screen_time)'
    },
    selectedCategory: {
      control: { type: 'select', options: ['all', 'toy', 'activity', 'privilege', 'treat', 'general'] },
      description: 'Выбранная категория для фильтрации'
    }
  }
}

// Магазин по умолчанию
export const Default = {
  args: {
    rewards: mockRewards,
    userBalance: { stars: 50, money: 100, screen_time: 60 },
    selectedCategory: 'all'
  },
  render: (args) => {
    const [selectedCategory, setSelectedCategory] = useState(args.selectedCategory)
    return (
      <RewardsShop
        {...args}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
      />
    )
  }
}

// Магазин с низким балансом
export const LowBalance = {
  args: {
    rewards: mockRewards,
    userBalance: { stars: 10, money: 20, screen_time: 30 },
    selectedCategory: 'all'
  },
  render: (args) => {
    const [selectedCategory, setSelectedCategory] = useState(args.selectedCategory)
    return (
      <RewardsShop
        {...args}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
      />
    )
  }
}

// Магазин с фильтром по категории "Игрушки"
export const ToysCategory = {
  args: {
    rewards: mockRewards,
    userBalance: { stars: 100, money: 200, screen_time: 120 },
    selectedCategory: 'toy'
  },
  render: (args) => {
    const [selectedCategory, setSelectedCategory] = useState(args.selectedCategory)
    return (
      <RewardsShop
        {...args}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
      />
    )
  }
}

// Пустой магазин
export const EmptyShop = {
  args: {
    rewards: [],
    userBalance: { stars: 0, money: 0, screen_time: 0 },
    selectedCategory: 'all'
  },
  render: (args) => {
    const [selectedCategory, setSelectedCategory] = useState(args.selectedCategory)
    return (
      <RewardsShop
        {...args}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
      />
    )
  }
}

// Магазин с большим балансом
export const HighBalance = {
  args: {
    rewards: mockRewards,
    userBalance: { stars: 500, money: 1000, screen_time: 300 },
    selectedCategory: 'all'
  },
  render: (args) => {
    const [selectedCategory, setSelectedCategory] = useState(args.selectedCategory)
    return (
      <RewardsShop
        {...args}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
      />
    )
  }
}
