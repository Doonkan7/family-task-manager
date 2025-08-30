/* jshint esversion: 9 */
/* jshint ignore: start */
import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import RewardsShop from '../RewardsShop'
import { supabase } from '../../lib/supabase'

// Моки для Supabase
vi.mock('../../lib/supabase', () => ({
  supabase: {
    auth: {
      getUser: vi.fn(),
      onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } }))
    },
    from: vi.fn(() => ({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn(),
      order: vi.fn().mockReturnThis(),
      insert: vi.fn(),
      update: vi.fn()
    }))
  }
}))

// Моки для Framer Motion
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }) => <div {...props}>{children}</div>
  },
  AnimatePresence: ({ children }) => <>{children}</>
}))

// Тестовые данные
const mockUser = {
  id: 'user-123',
  email: 'child@test.com',
  role: 'child',
  family_id: 'family-123'
}

const mockRewards = [
  {
    id: 'reward-1',
    title: 'Игрушка',
    description: 'Крутая игрушка',
    category: 'toy',
    cost_stars: 10,
    cost_money: 50,
    is_active: true,
    created_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 'reward-2',
    title: 'Активность',
    description: 'Интересная активность',
    category: 'activity',
    cost_stars: 5,
    cost_money: 0,
    is_active: true,
    created_at: '2024-01-01T00:00:00Z'
  }
]

const mockBalance = {
  user_id: 'user-123',
  total_stars: 20,
  total_money: 100,
  total_screen_time: 30
}

// Утилита для рендеринга с провайдерами
const renderWithProviders = (component) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false }
    }
  })

  return render(
    <QueryClientProvider client={queryClient}>
      {component}
    </QueryClientProvider>
  )
}

describe('RewardsShop Component', () => {
  let user
  let mockSupabase

  beforeEach(() => {
    user = userEvent.setup()
    mockSupabase = supabase

    // Очистка всех моков
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.resetAllMocks()
  })

  describe('Аутентификация и авторизация', () => {
    test('отображает ошибку для неавторизованного пользователя', async () => {
      mockSupabase.auth.getUser.mockResolvedValue({ data: { user: null } })

      renderWithProviders(<RewardsShop />)

      await waitFor(() => {
        expect(screen.getByText('Ошибка авторизации')).toBeInTheDocument()
      })
    })

    test('блокирует доступ для пользователей с ролью parent', async () => {
      const parentUser = { ...mockUser, role: 'parent' }
      mockSupabase.auth.getUser.mockResolvedValue({ data: { user: parentUser } })

      renderWithProviders(<RewardsShop />)

      await waitFor(() => {
        expect(screen.getByText('Этот раздел доступен только для детей')).toBeInTheDocument()
      })
    })

    test('разрешает доступ для пользователей с ролью child', async () => {
      mockSupabase.auth.getUser.mockResolvedValue({ data: { user: mockUser } })
      mockSupabase.from.mockReturnValue({
        select: vi.fn().mockResolvedValue({ data: mockUser, error: null }),
        eq: vi.fn().mockReturnThis(),
        single: vi.fn().mockResolvedValue({ data: mockUser, error: null })
      })

      renderWithProviders(<RewardsShop />)

      await waitFor(() => {
        expect(screen.getByText('🛒 Магазин наград')).toBeInTheDocument()
      })
    })
  })

  describe('Загрузка данных', () => {
    test('отображает состояние загрузки', () => {
      mockSupabase.auth.getUser.mockResolvedValue({ data: { user: mockUser } })

      renderWithProviders(<RewardsShop />)

      expect(screen.getByText('Загружаем магазин наград...')).toBeInTheDocument()
    })

    test('загружает награды и баланс пользователя', async () => {
      mockSupabase.auth.getUser.mockResolvedValue({ data: { user: mockUser } })

      // Мок для получения профиля
      const profileMock = mockSupabase.from().select().eq().single
      profileMock.mockResolvedValue({ data: mockUser, error: null })

      // Мок для получения наград
      const rewardsMock = mockSupabase.from().select().eq().eq().order
      rewardsMock.mockResolvedValue({ data: mockRewards, error: null })

      // Мок для получения баланса
      const balanceMock = mockSupabase.from().select().eq().single
      balanceMock.mockResolvedValue({ data: mockBalance, error: null })

      renderWithProviders(<RewardsShop />)

      await waitFor(() => {
        expect(screen.getByText('Игрушка')).toBeInTheDocument()
        expect(screen.getByText('⭐ 20')).toBeInTheDocument()
        expect(screen.getByText('💰 100₽')).toBeInTheDocument()
      })
    })

    test('обрабатывает ошибку загрузки наград', async () => {
      mockSupabase.auth.getUser.mockResolvedValue({ data: { user: mockUser } })

      // Мок для получения профиля
      const profileMock = mockSupabase.from().select().eq().single
      profileMock.mockResolvedValue({ data: mockUser, error: null })

      // Мок для ошибки получения наград
      const rewardsMock = mockSupabase.from().select().eq().eq().order
      rewardsMock.mockResolvedValue({ data: null, error: { message: 'Ошибка сети' } })

      renderWithProviders(<RewardsShop />)

      await waitFor(() => {
        expect(screen.getByText('Ошибка загрузки наград')).toBeInTheDocument()
      })
    })
  })

  describe('Отображение баланса', () => {
    test('отображает баланс пользователя', async () => {
      mockSupabase.auth.getUser.mockResolvedValue({ data: { user: mockUser } })

      // Настройка моков
      const profileMock = mockSupabase.from().select().eq().single
      profileMock.mockResolvedValue({ data: mockUser, error: null })

      const rewardsMock = mockSupabase.from().select().eq().eq().order
      rewardsMock.mockResolvedValue({ data: mockRewards, error: null })

      const balanceMock = mockSupabase.from().select().eq().single
      balanceMock.mockResolvedValue({ data: mockBalance, error: null })

      renderWithProviders(<RewardsShop />)

      await waitFor(() => {
        expect(screen.getByText('⭐ 20')).toBeInTheDocument()
        expect(screen.getByText('💰 100₽')).toBeInTheDocument()
        expect(screen.getByText('🎮 30мин')).toBeInTheDocument()
      })
    })

    test('обрабатывает отсутствие баланса', async () => {
      mockSupabase.auth.getUser.mockResolvedValue({ data: { user: mockUser } })

      // Настройка моков
      const profileMock = mockSupabase.from().select().eq().single
      profileMock.mockResolvedValue({ data: mockUser, error: null })

      const rewardsMock = mockSupabase.from().select().eq().eq().order
      rewardsMock.mockResolvedValue({ data: mockRewards, error: null })

      const balanceMock = mockSupabase.from().select().eq().single
      balanceMock.mockResolvedValue({ data: null, error: null })

      renderWithProviders(<RewardsShop />)

      await waitFor(() => {
        expect(screen.getByText('⭐ 0')).toBeInTheDocument()
        expect(screen.getByText('💰 0₽')).toBeInTheDocument()
        expect(screen.getByText('🎮 0мин')).toBeInTheDocument()
      })
    })
  })

  describe('Фильтрация наград', () => {
    test('отображает все награды по умолчанию', async () => {
      mockSupabase.auth.getUser.mockResolvedValue({ data: { user: mockUser } })

      // Настройка моков
      const profileMock = mockSupabase.from().select().eq().single
      profileMock.mockResolvedValue({ data: mockUser, error: null })

      const rewardsMock = mockSupabase.from().select().eq().eq().order
      rewardsMock.mockResolvedValue({ data: mockRewards, error: null })

      const balanceMock = mockSupabase.from().select().eq().single
      balanceMock.mockResolvedValue({ data: mockBalance, error: null })

      renderWithProviders(<RewardsShop />)

      await waitFor(() => {
        expect(screen.getByText('Игрушка')).toBeInTheDocument()
        expect(screen.getByText('Активность')).toBeInTheDocument()
      })
    })

    test('фильтрует награды по категории', async () => {
      mockSupabase.auth.getUser.mockResolvedValue({ data: { user: mockUser } })

      // Настройка моков
      const profileMock = mockSupabase.from().select().eq().single
      profileMock.mockResolvedValue({ data: mockUser, error: null })

      const rewardsMock = mockSupabase.from().select().eq().eq().order
      rewardsMock.mockResolvedValue({ data: mockRewards, error: null })

      const balanceMock = mockSupabase.from().select().eq().single
      balanceMock.mockResolvedValue({ data: mockBalance, error: null })

      renderWithProviders(<RewardsShop />)

      await waitFor(() => {
        expect(screen.getByText('Игрушка')).toBeInTheDocument()
      })

      // Клик по фильтру "Игрушки"
      const toyFilter = screen.getByText('🧸 Игрушки')
      await user.click(toyFilter)

      expect(screen.getByText('Игрушка')).toBeInTheDocument()
      expect(screen.queryByText('Активность')).not.toBeInTheDocument()
    })
  })

  describe('Проверка возможности покупки', () => {
    test('отмечает доступные для покупки награды', async () => {
      mockSupabase.auth.getUser.mockResolvedValue({ data: { user: mockUser } })

      // Настройка моков
      const profileMock = mockSupabase.from().select().eq().single
      profileMock.mockResolvedValue({ data: mockUser, error: null })

      const rewardsMock = mockSupabase.from().select().eq().eq().order
      rewardsMock.mockResolvedValue({ data: mockRewards, error: null })

      const balanceMock = mockSupabase.from().select().eq().single
      balanceMock.mockResolvedValue({ data: mockBalance, error: null })

      renderWithProviders(<RewardsShop />)

      await waitFor(() => {
        const buyButtons = screen.getAllByText('🛒 Купить награду')
        expect(buyButtons.length).toBeGreaterThan(0)
      })
    })

    test('блокирует покупку при недостатке средств', async () => {
      const lowBalance = { ...mockBalance, total_stars: 2, total_money: 10 }
      mockSupabase.auth.getUser.mockResolvedValue({ data: { user: mockUser } })

      // Настройка моков
      const profileMock = mockSupabase.from().select().eq().single
      profileMock.mockResolvedValue({ data: mockUser, error: null })

      const rewardsMock = mockSupabase.from().select().eq().eq().order
      rewardsMock.mockResolvedValue({ data: mockRewards, error: null })

      const balanceMock = mockSupabase.from().select().eq().single
      balanceMock.mockResolvedValue({ data: lowBalance, error: null })

      renderWithProviders(<RewardsShop />)

      await waitFor(() => {
        expect(screen.getByText('❌ Недостаточно средств')).toBeInTheDocument()
      })
    })
  })

  describe('Процесс покупки', () => {
    test('успешно покупает награду', async () => {
      mockSupabase.auth.getUser.mockResolvedValue({ data: { user: mockUser } })

      // Настройка моков
      const profileMock = mockSupabase.from().select().eq().single
      profileMock.mockResolvedValue({ data: mockUser, error: null })

      const rewardsMock = mockSupabase.from().select().eq().eq().order
      rewardsMock.mockResolvedValue({ data: mockRewards, error: null })

      const balanceMock = mockSupabase.from().select().eq().single
      balanceMock.mockResolvedValue({ data: mockBalance, error: null })

      const purchaseMock = mockSupabase.from().insert
      purchaseMock.mockResolvedValue({ error: null })

      renderWithProviders(<RewardsShop />)

      await waitFor(() => {
        expect(screen.getByText('Игрушка')).toBeInTheDocument()
      })

      // Мок для window.alert
      const alertMock = vi.spyOn(window, 'alert').mockImplementation(() => {})

      // Клик по кнопке покупки
      const buyButton = screen.getByText('🛒 Купить награду')
      await user.click(buyButton)

      expect(alertMock).toHaveBeenCalledWith('🎉 Поздравляем! Вы успешно купили "Игрушка"')

      alertMock.mockRestore()
    })

    test('обрабатывает ошибку при покупке', async () => {
      mockSupabase.auth.getUser.mockResolvedValue({ data: { user: mockUser } })

      // Настройка моков
      const profileMock = mockSupabase.from().select().eq().single
      profileMock.mockResolvedValue({ data: mockUser, error: null })

      const rewardsMock = mockSupabase.from().select().eq().eq().order
      rewardsMock.mockResolvedValue({ data: mockRewards, error: null })

      const balanceMock = mockSupabase.from().select().eq().single
      balanceMock.mockResolvedValue({ data: mockBalance, error: null })

      const purchaseMock = mockSupabase.from().insert
      purchaseMock.mockResolvedValue({ error: { message: 'Ошибка сервера' } })

      renderWithProviders(<RewardsShop />)

      await waitFor(() => {
        expect(screen.getByText('Игрушка')).toBeInTheDocument()
      })

      // Клик по кнопке покупки
      const buyButton = screen.getByText('🛒 Купить награду')
      await user.click(buyButton)

      expect(screen.getByText('Ошибка при покупке награды')).toBeInTheDocument()
    })
  })

  describe('Состояния компонента', () => {
    test('отображает пустое состояние при отсутствии наград', async () => {
      mockSupabase.auth.getUser.mockResolvedValue({ data: { user: mockUser } })

      // Настройка моков
      const profileMock = mockSupabase.from().select().eq().single
      profileMock.mockResolvedValue({ data: mockUser, error: null })

      const rewardsMock = mockSupabase.from().select().eq().eq().order
      rewardsMock.mockResolvedValue({ data: [], error: null })

      const balanceMock = mockSupabase.from().select().eq().single
      balanceMock.mockResolvedValue({ data: mockBalance, error: null })

      renderWithProviders(<RewardsShop />)

      await waitFor(() => {
        expect(screen.getByText('Наград пока нет')).toBeInTheDocument()
      })
    })

    test('позволяет закрыть сообщение об ошибке', async () => {
      mockSupabase.auth.getUser.mockResolvedValue({ data: { user: mockUser } })

      // Настройка моков
      const profileMock = mockSupabase.from().select().eq().single
      profileMock.mockResolvedValue({ data: mockUser, error: null })

      const rewardsMock = mockSupabase.from().select().eq().eq().order
      rewardsMock.mockResolvedValue({ data: mockRewards, error: null })

      const balanceMock = mockSupabase.from().select().eq().single
      balanceMock.mockResolvedValue({ data: mockBalance, error: null })

      renderWithProviders(<RewardsShop />)

      await waitFor(() => {
        expect(screen.getByText('Игрушка')).toBeInTheDocument()
      })

      // Имитация ошибки
      const errorButton = screen.getByText('✕')
      await user.click(errorButton)

      // Проверяем что ошибка исчезла
      expect(screen.queryByText('Ошибка')).not.toBeInTheDocument()
    })
  })
})
/* jshint ignore: end */
