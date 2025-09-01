/* Файл: src/components/TaskList.stories.jsx */
/* Описание: Stories для компонента TaskList */

import { fn } from '@storybook/test';
import TaskList from './TaskList';

export default {
  title: 'Components/TaskList',
  component: TaskList,
  parameters: {
    layout: 'padded',
  },
  argTypes: {
    filterType: {
      control: { type: 'select' },
      options: ['all', 'achievements', 'thanks', 'today'],
    },
  },
};

// Mock данные для задач
const mockTasks = [
  {
    id: '1',
    title: 'Убрать комнату',
    description: 'Убрать игрушки и одежду',
    priority: 'high',
    isAchievement: false,
    isThank: false,
    isToday: true,
    project: 'Дом',
    reward: 5,
  },
  {
    id: '2',
    title: 'Помочь маме',
    description: 'Помочь с приготовлением ужина',
    priority: 'medium',
    isAchievement: true,
    isThank: false,
    isToday: false,
    project: 'Кухня',
    reward: 10,
  },
  {
    id: '3',
    title: 'Сказать спасибо',
    description: 'Поблагодарить родителей за помощь',
    priority: 'low',
    isAchievement: false,
    isThank: true,
    isToday: true,
    project: 'Благодарность',
    reward: 0,
  },
];

// Основная история
export const Default = {
  args: {
    tasks: mockTasks,
    onAddTask: fn(),
    onTaskComplete: fn(),
    filterType: 'all',
    selectedProjects: [],
  },
};

// История с фильтром "Достижения"
export const AchievementsOnly = {
  args: {
    tasks: mockTasks,
    onAddTask: fn(),
    onTaskComplete: fn(),
    filterType: 'achievements',
    selectedProjects: [],
  },
};

// История с фильтром "Сегодня"
export const TodayOnly = {
  args: {
    tasks: mockTasks,
    onAddTask: fn(),
    onTaskComplete: fn(),
    filterType: 'today',
    selectedProjects: [],
  },
};

// История без задач
export const Empty = {
  args: {
    tasks: [],
    onAddTask: fn(),
    onTaskComplete: fn(),
    filterType: 'all',
    selectedProjects: [],
  },
};
