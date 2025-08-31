/* Файл: src/App.jsx */
/* jshint esversion: 9 */
/* jshint ignore: start */
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { supabase } from './lib/supabase'

import Login from './components/Login'
import Profile from './components/Profile'
import Tasks from './components/Tasks'
import ParentDashboard from './components/ParentDashboard'
import RewardsShop from './components/RewardsShop'
import Onboarding from './components/Onboarding'
import FamilyTaskInterface from './components/FamilyTaskInterface'
import Chip from './components/Chip'

const { NavigationChip } = Chip

// Импорт автотеста для диагностики
import SystemAutoTest from './utils/systemAutoTest'

function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [currentView, setCurrentView] = useState('family-task') // 'tasks', 'profile', 'parent', 'family-task'
  const [userProfile, setUserProfile] = useState(null) // Профиль пользователя с ролью
  const [showOnboarding, setShowOnboarding] = useState(false)

  useEffect(() => {
    // Обработка email подтверждения при загрузке приложения
    const handleEmailConfirmation = async () => {
      try {
        // Проверяем URL параметры для подтверждения email
        const hashParams = new URLSearchParams(window.location.hash.substring(1))
        const urlParams = new URLSearchParams(window.location.search)

        const accessToken = hashParams.get('access_token') || urlParams.get('access_token')
        const refreshToken = hashParams.get('refresh_token') || urlParams.get('refresh_token')
        const type = hashParams.get('type') || urlParams.get('type')
        const error = hashParams.get('error') || urlParams.get('error')
        const errorDescription = hashParams.get('error_description') || urlParams.get('error_description')

        // Если есть токены для подтверждения email
        if (accessToken && refreshToken && (type === 'signup' || type === 'invite')) {
          // Устанавливаем сессию с токенами
          const { error: sessionError } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken
          })

          if (sessionError) {
            console.error('Ошибка установки сессии:', sessionError.message)
          } else {
            console.log('Email подтвержден, пользователь вошел в систему')
            // Очищаем URL от параметров подтверждения
            window.history.replaceState({}, document.title, window.location.pathname)
          }
        } else if (error) {
          console.error('Ошибка подтверждения email:', errorDescription || error)
          // Очищаем URL от параметров ошибки
          window.history.replaceState({}, document.title, window.location.pathname)
        }
      } catch (err) {
        console.error('Ошибка обработки подтверждения email:', err)
      }
    }

    // Выполняем обработку подтверждения
    handleEmailConfirmation()

    // Получаем начальную сессию
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoading(false)
    })

    // Слушатель изменений аутентификации
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setSession(session)
      if (!session) {
        setUserProfile(null) // Очищаем профиль при выходе
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  // Проверка onboarding
  useEffect(() => {
    const selectedRole = localStorage.getItem('selectedRole')
    setShowOnboarding(!selectedRole)
  }, [])

  // Получение профиля пользователя после установки сессии
  useEffect(() => {
    const loadUserProfile = async () => {
      if (!session?.user) {
        setUserProfile(null)
        return
      }

      try {
        const { data: profile, error } = await supabase
          .from('users')
          .select('*')
          .eq('id', session.user.id)
          .single()

        if (error) {
          console.error('Ошибка загрузки профиля:', error)
          return
        }

        setUserProfile(profile)
      } catch (err) {
        console.error('Ошибка при загрузке профиля:', err)
      }
    }

    loadUserProfile()
  }, [session])

  // После аутентификации гарантируем наличие базового профиля
  useEffect(() => {
    const ensureProfile = async () => {
      // Гарантируем наличие аутентифицированного пользователя
      const { data: userData } = await supabase.auth.getUser()
      const user = userData?.user
      if (!user?.email) return
      try {
        const email = user.email
        const authMeta = user.user_metadata || {}
        const requestedFamily = authMeta.requested_family_code || null

        console.log('ensureProfile: user metadata:', authMeta)
        console.log('ensureProfile: role from metadata:', authMeta.role)
        
        // Если роль не установлена в метаданных, устанавливаем по умолчанию 'parent'
        if (!authMeta.role) {
          console.log('ensureProfile: role not found in metadata, setting to parent by default')
          const { error: updateMetaErr } = await supabase.auth.updateUser({
            data: {
              ...authMeta,
              role: 'parent'
            }
          })
          if (updateMetaErr) {
            console.error('ensureProfile: failed to update metadata with role:', updateMetaErr)
          } else {
            console.log('ensureProfile: successfully updated metadata with role: parent')
            // Обновляем локальную копию метаданных
            authMeta.role = 'parent'
          }
        }

        // 1) Проверяем, существует ли профиль пользователя
        const { data: existing, error: selErr } = await supabase
          .from('users')
          .select('*')
          .eq('email', email)
          .maybeSingle()

        if (selErr) {
          // If RLS denies select, just exit silently
          return
        }

        let profile = existing
        if (!existing) {
          // Вставляем минимальный профиль
          console.log('ensureProfile: creating new profile with role:', authMeta.role || 'parent')
          const { data: inserted, error: insErr } = await supabase
            .from('users')
            .insert([
              {
                email,
                phone: null,
                role: authMeta.role || 'parent',
                verified: true,
                family_id: null,
                id: user.id,
              },
            ])
            .select('*')
            .single()
          if (insErr) {
            console.error('ensureProfile: insert error:', insErr)
            return
          }
          console.log('ensureProfile: inserted profile:', inserted)
          profile = inserted
        } else {
          // Существующий профиль найден - обновляем роль из метаданных если она отличается
          console.log('ensureProfile: existing profile found with role:', existing.role)
          if (authMeta.role && authMeta.role !== existing.role) {
            console.log('ensureProfile: updating existing profile role from', existing.role, 'to', authMeta.role)
            const { data: updatedExisting, error: updateErr } = await supabase
              .from('users')
              .update({ role: authMeta.role })
              .eq('id', user.id)
              .select('*')
              .single()
            if (updateErr) {
              console.error('ensureProfile: update existing role error:', updateErr)
            } else {
              console.log('ensureProfile: updated existing profile:', updatedExisting)
              profile = updatedExisting
            }
          }
        }

        // 2) Если нет семьи — пытаемся присоединить по коду или создаем новую
        if (!profile?.family_id) {
          let targetFamilyId = null

          if (requestedFamily) {
            const { data: fam, error: famErr } = await supabase
              .from('families')
              .select('family_id')
              .eq('family_id', requestedFamily)
              .maybeSingle()
            if (!famErr && fam) {
              targetFamilyId = fam.family_id
            }
          }

          // Если кода нет или он невалиден — создаем новую семью
          if (!targetFamilyId) {
            console.log('ensureProfile: creating new family for user')
            const { data: newFam, error: newFamErr } = await supabase
              .from('families')
              .insert([{ family_name: `Семья ${email.split('@')[0]}` }])
              .select('*')
              .single()
            if (newFamErr) {
              console.error('ensureProfile: family creation error:', newFamErr)
              return
            }
            targetFamilyId = newFam.family_id
            console.log('ensureProfile: created family with id:', targetFamilyId)
          }

          // Обновляем пользователя с family_id
          console.log('ensureProfile: updating user with family_id:', targetFamilyId)
          const { data: updatedProfile } = await supabase
            .from('users')
            .update({ family_id: targetFamilyId })
            .eq('id', user.id)
            .select('*')
            .single()
          
          if (updatedProfile) {
            console.log('ensureProfile: updated profile with family:', updatedProfile)
            setUserProfile(updatedProfile)
          }
        } else if (profile) {
          // Профиль уже существует, устанавливаем его
          console.log('ensureProfile: existing profile found:', profile)
          setUserProfile(profile)
        }
      } catch (e) {
        // Не ломаем UI; логируем ошибку для отладки
        console.warn('ensureProfile error', e)
      }
    }

    if (session?.user) {
      ensureProfile()
    }
  }, [session])

  const handleLogout = async () => {
    await supabase.auth.signOut()
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-primary-bg">
        <motion.div
          className="card text-center max-w-md mx-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <motion.div
            className="text-4xl mb-4"
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          >
            🔄
          </motion.div>
          <h1 className="text-heading text-xl mb-2">Загрузка...</h1>
          <p className="text-body text-gray-600">Подготовка приложения</p>
        </motion.div>
      </div>
    )
  }

  if (!session) {
    return (
      <>
        {showOnboarding ? (
          <Onboarding onRoleSelected={() => setShowOnboarding(false)} />
        ) : (
          <Login />
        )}
      </>
    )
  }

  return (
    <>
      <div className="min-h-screen relative z-10">
        <header className="bg-secondary-bg shadow-sm border-b">
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex justify-between items-center">
              <h1 className="text-heading text-xl sm:text-2xl font-bold text-text-black">
                Family Task Manager
              </h1>
              <nav className="flex items-center space-x-2 sm:space-x-3">
                <button
                  onClick={() => setCurrentView('family-task')}
                  className={`nav-item text-xs sm:text-sm ${currentView === 'family-task' ? 'active' : ''}`}
                  title="Домой"
                >
                  <span className="hidden sm:inline">🏠 Домой</span>
                  <span className="sm:hidden">🏠</span>
                </button>

                <button
                  onClick={() => setCurrentView('tasks')}
                  className={`nav-item text-xs sm:text-sm ${currentView === 'tasks' ? 'active' : ''}`}
                  title={userProfile?.role === 'parent' ? 'Задачи детей' : 'Мои задачи'}
                >
                  <span className="hidden sm:inline">{userProfile?.role === 'parent' ? '👶 Задачи детей' : '📋 Мои задачи'}</span>
                  <span className="sm:hidden">{userProfile?.role === 'parent' ? '👶' : '📋'}</span>
                </button>

                {userProfile?.role === 'parent' && (
                  <button
                    onClick={() => setCurrentView('parent')}
                    className={`nav-item text-xs sm:text-sm ${currentView === 'parent' ? 'active' : ''}`}
                    title="Управление"
                  >
                    <span className="hidden sm:inline">👑 Управление</span>
                    <span className="sm:hidden">👑</span>
                  </button>
                )}

                <button
                  onClick={() => setCurrentView('profile')}
                  className={`nav-item text-xs sm:text-sm ${currentView === 'profile' ? 'active' : ''}`}
                  title="Профиль"
                >
                  <span className="hidden sm:inline">👤 Профиль</span>
                  <span className="sm:hidden">👤</span>
                </button>

                <button
                  onClick={handleLogout}
                  className="nav-item text-xs sm:text-sm text-red-600 hover:bg-red-50"
                  title="Выйти"
                >
                  <span className="hidden sm:inline">🚪 Выйти</span>
                  <span className="sm:hidden">🚪</span>
                </button>
              </nav>
            </div>
          </div>
        </header>

        <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {currentView === 'family-task' ? (
            <FamilyTaskInterface user={userProfile} family={{ name: 'Наша семья' }} />
          ) : currentView === 'tasks' ? (
            <Tasks />
          ) : currentView === 'parent' ? (
            <ParentDashboard />
          ) : (
            <Profile />
          )}
        </main>
      </div>
    </>
  )
}

export default App