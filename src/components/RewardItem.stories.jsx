/* Файл: src/components/RewardItem.stories.jsx */
/* Назначение: Stories для компонента RewardItem */
/* Демонстрирует различные типы наград с разными стоимостями */

import { useState } from 'react'
import { motion } from 'framer-motion'
import { FaStar, FaCoins, FaClock, FaShoppingCart } from 'react-icons/fa'

// Компонент для отображения элемента награды
const RewardItem = ({ reward, userBalance = { stars: 100, money: 200, screen_time: 60 }, onPurchase }) => {
  const [isPurchasing, setIsPurchasing] = useState(false)

  const canAfford = () => {
    return userBalance.stars >= reward.cost_stars &&
           userBalance.money >= reward.cost_money
  }

  const handlePurchase = async () => {
    if (!canAfford() || isPurchasing) return

    setIsPurchasing(true)
    try {
      await onPurchase?.(reward.id)
    } finally {
      setIsPurchasing(false)
    }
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
      whileTap={{ scale: 0.98 }}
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

      {/* Стоимость награды */}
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
        disabled={!canAfford() || isPurchasing}
        className={`w-full flex items-center justify-center space-x-2 py-2 px-4 rounded-md transition-colors ${
          canAfford()
            ? 'bg-minecraft-green text-white hover:bg-green-600'
            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
        }`}
      >
        {isPurchasing ? (
          <>
            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
            <span>Покупка...</span>
          </>
        ) : (
          <>
            <FaShoppingCart className="text-sm" />
            <span>{canAfford() ? 'Купить' : 'Недостаточно средств'}</span>
          </>
        )}
      </button>
    </motion.div>
  )
}

// Mock функция для покупки
const mockPurchase = async (rewardId) => {
  console.log('Покупка награды:', rewardId)
  alert(`🎉 Награда "${rewardId}" куплена!`)
}

export default {
  title: 'Components/RewardItem',
  component: RewardItem,
  parameters: {
    docs: {
      description: {
        component: 'Элемент награды с отображением стоимости и возможностью покупки.'
      }
    }
  },
  argTypes: {
    reward: {
      control: 'object',
      description: 'Объект награды с полями title, description, category, cost_stars, cost_money'
    },
    userBalance: {
      control: 'object',
      description: 'Баланс пользователя (stars, money, screen_time)'
    }
  }
}

// Базовая награда
export const Default = {
  args: {
    reward: {
      id: 'reward-1',
      title: 'Мороженое',
      description: 'Большое мороженое в рожке',
      category: 'treat',
      cost_stars: 15,
      cost_money: 0
    },
    userBalance: { stars: 20, money: 0, screen_time: 0 }
  },
  render: (args) => <RewardItem {...args} onPurchase={mockPurchase} />
}

// Награда с деньгами
export const MoneyReward = {
  args: {
    reward: {
      id: 'reward-2',
      title: 'Новая игрушка',
      description: 'Мягкая игрушка на выбор',
      category: 'toy',
      cost_stars: 0,
      cost_money: 50
    },
    userBalance: { stars: 10, money: 60, screen_time: 0 }
  },
  render: (args) => <RewardItem {...args} onPurchase={mockPurchase} />
}

// Награда с комбинированной стоимостью
export const CombinedCost = {
  args: {
    reward: {
      id: 'reward-3',
      title: 'Поход в кино',
      description: 'Билет в кино на детский фильм',
      category: 'activity',
      cost_stars: 25,
      cost_money: 30
    },
    userBalance: { stars: 30, money: 40, screen_time: 0 }
  },
  render: (args) => <RewardItem {...args} onPurchase={mockPurchase} />
}

// Дорогая награда
export const ExpensiveReward = {
  args: {
    reward: {
      id: 'reward-4',
      title: 'Новый велосипед',
      description: 'Красный велосипед с корзинкой',
      category: 'toy',
      cost_stars: 100,
      cost_money: 200
    },
    userBalance: { stars: 50, money: 100, screen_time: 0 }
  },
  render: (args) => <RewardItem {...args} onPurchase={mockPurchase} />
}

// Недоступная награда (недостаточно средств)
export const UnaffordableReward = {
  args: {
    reward: {
      id: 'reward-5',
      title: 'Путешествие в Диснейленд',
      description: 'Поездка в Диснейленд на неделю',
      category: 'activity',
      cost_stars: 500,
      cost_money: 1000
    },
    userBalance: { stars: 100, money: 200, screen_time: 0 }
  },
  render: (args) => <RewardItem {...args} onPurchase={mockPurchase} />
}

// Награда категории "привилегии"
export const PrivilegeReward = {
  args: {
    reward: {
      id: 'reward-6',
      title: 'Дополнительное время экрана',
      description: '30 минут дополнительного времени на планшете',
      category: 'privilege',
      cost_stars: 20,
      cost_money: 0
    },
    userBalance: { stars: 25, money: 10, screen_time: 0 }
  },
  render: (args) => <RewardItem {...args} onPurchase={mockPurchase} />
}

// Награда категории "общее"
export const GeneralReward = {
  args: {
    reward: {
      id: 'reward-7',
      title: 'Похвала от родителей',
      description: 'Особая похвала и объятия от мамы и папы',
      category: 'general',
      cost_stars: 5,
      cost_money: 0
    },
    userBalance: { stars: 10, money: 0, screen_time: 0 }
  },
  render: (args) => <RewardItem {...args} onPurchase={mockPurchase} />
}
