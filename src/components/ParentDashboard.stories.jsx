/* Файл: src/components/ParentDashboard.stories.jsx */
/* Описание: Stories для компонента ParentDashboard */

import { fn } from '@storybook/test';
import ParentDashboard from './ParentDashboard';

export default {
  title: 'Components/ParentDashboard',
  component: ParentDashboard,
  parameters: {
    layout: 'fullscreen',
  },
};

// Mock данные для семьи
const mockFamilyChildren = [
  { id: 'child1', email: 'child1@example.com', created_at: '2023-01-01T00:00:00Z' },
  { id: 'child2', email: 'child2@example.com', created_at: '2023-02-01T00:00:00Z' },
];

// Mock данные для задач
const mockPendingTasks = [
  {
    id: 'task1',
    title: 'Убрать комнату',
    status: 'completed',
    assigned_user: { email: 'child1@example.com' },
    created_user: { email: 'parent@example.com' },
    completed_at: '2023-09-01T10:00:00Z',
  },
  {
    id: 'task2',
    title: 'Помочь с ужином',
    status: 'completed',
    assigned_user: { email: 'child2@example.com' },
    created_user: { email: 'parent@example.com' },
    completed_at: '2023-09-01T11:00:00Z',
  },
];

// Основная история
export const Default = {
  args: {
    // Mock данные будут предоставлены через контекст или props в реальном приложении
  },
  parameters: {
    docs: {
      description: {
        story: 'Основная панель управления родителя с обзором задач и детей семьи.',
      },
    },
  },
};

// История с задачами на проверке
export const WithPendingTasks = {
  args: {
    // В реальном приложении данные приходят из Supabase
  },
  parameters: {
    docs: {
      description: {
        story: 'Панель с задачами, ожидающими подтверждения от родителя.',
      },
    },
  },
};

// История без детей
export const NoChildren = {
  args: {
    // Mock для пустой семьи
  },
  parameters: {
    docs: {
      description: {
        story: 'Панель для семьи без зарегистрированных детей.',
      },
    },
  },
};
