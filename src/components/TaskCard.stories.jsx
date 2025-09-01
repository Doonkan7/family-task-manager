/* Файл: src/components/TaskCard.stories.jsx */
/* Назначение: Stories для компонента TaskCard */
/* Демонстрирует различные состояния карточки задачи */

import TaskCard from './Tasks'

// Mock данные для демонстрации
const mockTaskLowPriority = {
  id: 'task-1',
  title: 'Убрать комнату',
  description: 'Навести порядок в своей комнате: убрать игрушки, заправить кровать, протереть пыль',
  status: 'pending',
  priority: 'low',
  reward: { stars: 5, money: 0, screen_time: 0 },
  due_date: '2024-09-15',
  assigned_by: { id: 'parent-1', email: 'parent@example.com', role: 'parent' },
  family: { family_name: 'Семья Иванова' }
}

const mockTaskMediumPriority = {
  ...mockTaskLowPriority,
  id: 'task-2',
  title: 'Сделать домашнее задание',
  description: 'Выполнить все задания по математике и русскому языку',
  status: 'in_progress',
  priority: 'medium',
  reward: { stars: 10, money: 0, screen_time: 15 }
}

const mockTaskHighPriority = {
  ...mockTaskLowPriority,
  id: 'task-3',
  title: 'Подготовиться к контрольной',
  description: 'Повторить все темы по истории за 5 класс',
  status: 'completed',
  priority: 'high',
  reward: { stars: 20, money: 50, screen_time: 30 },
  proof_url: 'https://example.com/proof.jpg'
}

const mockTaskConfirmed = {
  ...mockTaskLowPriority,
  id: 'task-4',
  title: 'Помочь с ужином',
  description: 'Помочь маме приготовить салат и накрыть на стол',
  status: 'confirmed',
  priority: 'medium',
  reward: { stars: 8, money: 0, screen_time: 10 }
}

const mockTaskRejected = {
  ...mockTaskLowPriority,
  id: 'task-5',
  title: 'Поиграть на улице',
  description: 'Выйти погулять во двор на 30 минут',
  status: 'rejected',
  priority: 'low',
  rejection_reason: 'Погода была плохая, дождь шел весь день'
}

// Wrapper компонент для демонстрации TaskCard
const TaskCardWrapper = ({ task }) => {
  return (
    <div className="max-w-md mx-auto p-4 bg-gray-50 rounded-lg">
      <TaskCard task={task} />
    </div>
  )
}

export default {
  title: 'Components/TaskCard',
  component: TaskCard,
  parameters: {
    docs: {
      description: {
        component: 'Карточка задачи с различными состояниями приоритетов и статусов выполнения.'
      }
    }
  },
  argTypes: {
    task: {
      control: 'object',
      description: 'Объект задачи с полями title, description, status, priority и т.д.'
    }
  }
}

// Низкий приоритет - ожидает выполнения
export const LowPriorityPending = {
  args: {
    task: mockTaskLowPriority
  },
  render: (args) => <TaskCardWrapper task={args.task} />
}

// Средний приоритет - в процессе выполнения
export const MediumPriorityInProgress = {
  args: {
    task: mockTaskMediumPriority
  },
  render: (args) => <TaskCardWrapper task={args.task} />
}

// Высокий приоритет - выполнена
export const HighPriorityCompleted = {
  args: {
    task: mockTaskHighPriority
  },
  render: (args) => <TaskCardWrapper task={args.task} />
}

// Задача подтверждена родителем
export const Confirmed = {
  args: {
    task: mockTaskConfirmed
  },
  render: (args) => <TaskCardWrapper task={args.task} />
}

// Задача отклонена с причиной
export const Rejected = {
  args: {
    task: mockTaskRejected
  },
  render: (args) => <TaskCardWrapper task={args.task} />
}

// Задача с длинным описанием
export const LongDescription = {
  args: {
    task: {
      ...mockTaskMediumPriority,
      title: 'Большая уборка квартиры',
      description: 'Сегодня нужно сделать генеральную уборку всей квартиры. Это включает в себя: уборку всех комнат, мытье полов, чистку санузла, протирку пыли со всех поверхностей, чистку ковров пылесосом, мытье окон и подоконников. Также нужно вынести мусор и переработать вторсырье. Это очень ответственная задача, которая требует тщательного подхода и внимания к деталям.',
      priority: 'high'
    }
  },
  render: (args) => <TaskCardWrapper task={args.task} />
}

// Задача с большим вознаграждением
export const HighReward = {
  args: {
    task: {
      ...mockTaskHighPriority,
      title: 'Экзамен по математике',
      description: 'Подготовиться и сдать экзамен по математике на отличную оценку',
      reward: { stars: 50, money: 200, screen_time: 60 }
    }
  },
  render: (args) => <TaskCardWrapper task={args.task} />
}

// Задача без дедлайна
export const NoDeadline = {
  args: {
    task: {
      ...mockTaskLowPriority,
      due_date: null,
      title: 'Регулярная задача',
      description: 'Это повторяющаяся задача без конкретного срока выполнения'
    }
  },
  render: (args) => <TaskCardWrapper task={args.task} />
}

// Задача с фото-доказательством
export const WithPhotoProof = {
  args: {
    task: mockTaskHighPriority
  },
  render: (args) => <TaskCardWrapper task={args.task} />
}
