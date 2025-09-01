/* Файл: src/components/AuthHeader.stories.jsx */
/* Назначение: Stories для компонента AuthHeader */
/* Демонстрирует заголовок страницы аутентификации с различными вариантами */

import { FaLock, FaUser, FaChild, FaRocket, FaHeart } from 'react-icons/fa'

// Компонент для демонстрации заголовка аутентификации
const AuthHeader = ({ title, subtitle, icon, variant }) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'login':
        return 'bg-blue-50 border-blue-200'
      case 'register':
        return 'bg-green-50 border-green-200'
      case 'child':
        return 'bg-purple-50 border-purple-200'
      case 'parent':
        return 'bg-orange-50 border-orange-200'
      case 'family':
        return 'bg-pink-50 border-pink-200'
      default:
        return 'bg-gray-50 border-gray-200'
    }
  }

  const getIconColor = () => {
    switch (variant) {
      case 'login':
        return 'text-blue-500'
      case 'register':
        return 'text-green-500'
      case 'child':
        return 'text-purple-500'
      case 'parent':
        return 'text-orange-500'
      case 'family':
        return 'text-pink-500'
      default:
        return 'text-gray-500'
    }
  }

  return (
    <div className={`p-6 rounded-lg border-2 ${getVariantStyles()} text-center mb-8`}>
      <div className={`text-5xl mb-4 ${getIconColor()}`}>
        {icon}
      </div>
      <h1 className="text-2xl font-pixel text-gray-900 mb-2">
        {title}
      </h1>
      <p className="text-gray-600 leading-relaxed">
        {subtitle}
      </p>
    </div>
  )
}

export default {
  title: 'Components/AuthHeader',
  component: AuthHeader,
  parameters: {
    docs: {
      description: {
        component: 'Заголовок страниц аутентификации с иконками и различными вариантами оформления.'
      }
    }
  },
  argTypes: {
    title: {
      control: 'text',
      description: 'Основной заголовок'
    },
    subtitle: {
      control: 'text',
      description: 'Подзаголовок'
    },
    variant: {
      control: { type: 'select', options: ['login', 'register', 'child', 'parent', 'family', 'default'] },
      description: 'Вариант оформления'
    }
  }
}

// Заголовок входа
export const Login = {
  args: {
    title: 'Добро пожаловать обратно!',
    subtitle: 'Войдите в свой аккаунт, чтобы продолжить',
    icon: <FaLock />,
    variant: 'login'
  },
  render: (args) => <AuthHeader {...args} />
}

// Заголовок регистрации
export const Register = {
  args: {
    title: 'Создайте аккаунт',
    subtitle: 'Присоединяйтесь к семейному приложению для управления задачами',
    icon: <FaRocket />,
    variant: 'register'
  },
  render: (args) => <AuthHeader {...args} />
}

// Заголовок для детей
export const ChildMode = {
  args: {
    title: 'Привет, маленький герой!',
    subtitle: 'Время выполнять задачи и получать награды',
    icon: <FaChild />,
    variant: 'child'
  },
  render: (args) => <AuthHeader {...args} />
}

// Заголовок для родителей
export const ParentMode = {
  args: {
    title: 'Панель родителя',
    subtitle: 'Управляйте задачами и наградами семьи',
    icon: <FaUser />,
    variant: 'parent'
  },
  render: (args) => <AuthHeader {...args} />
}

// Заголовок семейного режима
export const FamilyMode = {
  args: {
    title: 'Семейный портал',
    subtitle: 'Вместе мы сильнее - управляйте задачами всей семьи',
    icon: <FaHeart />,
    variant: 'family'
  },
  render: (args) => <AuthHeader {...args} />
}

// Заголовок с длинным текстом
export const LongText = {
  args: {
    title: 'Добро пожаловать в систему управления семейными задачами',
    subtitle: 'Здесь вы можете создавать задачи, отслеживать их выполнение, настраивать награды и многое другое для улучшения организации жизни вашей семьи',
    icon: <FaRocket />,
    variant: 'register'
  },
  render: (args) => <AuthHeader {...args} />
}

// Заголовок с коротким текстом
export const ShortText = {
  args: {
    title: 'Вход',
    subtitle: 'Авторизуйтесь',
    icon: <FaLock />,
    variant: 'login'
  },
  render: (args) => <AuthHeader {...args} />
}

// Заголовок с эмодзи
export const EmojiIcon = {
  args: {
    title: 'Привет!',
    subtitle: 'Рады видеть вас снова',
    icon: '👋',
    variant: 'default'
  },
  render: (args) => <AuthHeader {...args} />
}

// Заголовок с большим эмодзи
export const LargeEmoji = {
  args: {
    title: 'Семья',
    subtitle: 'Семья - это главное',
    icon: '👨‍👩‍👧‍👦',
    variant: 'family'
  },
  render: (args) => <AuthHeader {...args} />
}

// Заголовок для админа
export const AdminMode = {
  args: {
    title: 'Админ панель',
    subtitle: 'Полный контроль над системой',
    icon: <FaLock />,
    variant: 'default'
  },
  render: (args) => <AuthHeader {...args} />
}

// Заголовок с кастомным стилем
export const CustomStyle = {
  args: {
    title: 'Добро пожаловать',
    subtitle: 'Начнем приключение',
    icon: '🌟',
    variant: 'default'
  },
  render: (args) => <AuthHeader {...args} />
}
