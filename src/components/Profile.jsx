// Компонент: src/components/Profile.jsx — управление семьей и QR-приглашениями в семью
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import QRInvite from './QRInvite'
import Invitations from './Invitations'
import { FaUsers, FaHome, FaQrcode, FaLink, FaSignOutAlt, FaUserFriends, FaUserPlus } from 'react-icons/fa'

export default function Profile() {
  const [user, setUser] = useState(null)
  const [userData, setUserData] = useState(null)
  const [family, setFamily] = useState(null)
  const [familyMembers, setFamilyMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [newFamilyCode, setNewFamilyCode] = useState('')
  const [isLeavingFamily, setIsLeavingFamily] = useState(false)
  const [familyBalance, setFamilyBalance] = useState(0)
  const [showQR, setShowQR] = useState(false)
  const [showInvitations, setShowInvitations] = useState(false)

  useEffect(() => {
    fetchUserData()
  }, [])

  const fetchUserData = async () => {
    const { data: { user: authUser } } = await supabase.auth.getUser()
    setUser(authUser)

    if (authUser) {
      // Получаем информацию о пользователе
      const { data: userData } = await supabase
        .from('users')
        .select('*')
        .eq('id', authUser.id)
        .single()

      setUserData(userData)

      if (userData && userData.family_id) {
        const { data: familyData } = await supabase
          .from('families')
          .select('*')
          .eq('family_id', userData.family_id)
          .single()

        setFamily(familyData)

        // Получаем членов семьи
        const { data: membersData } = await supabase
          .from('users')
          .select('*')
          .eq('family_id', userData.family_id)

        setFamilyMembers(membersData || [])

        // Получаем баланс семьи (сумма всех членов)
        const { data: balanceData } = await supabase
          .from('user_balances')
          .select('total_stars')
          .in('user_id', membersData?.map(m => m.id) || [])

        const familyBalance = balanceData?.reduce((sum, balance) => sum + (balance.total_stars || 0), 0) || 0
        setFamilyBalance(familyBalance)
      }
    }

    setLoading(false)
  }

  const joinFamily = async () => {
    if (!newFamilyCode) {
      alert('Введите код семьи')
      return
    }

    try {
      // Проверяем существование семьи
      const { error: familyError } = await supabase
        .from('families')
        .select('family_id')
        .eq('family_id', newFamilyCode)
        .single()

      if (familyError) throw familyError

      // Обновляем family_id пользователя
      const { error: updateError } = await supabase
        .from('users')
        .update({ family_id: newFamilyCode })
        .eq('id', user.id)

      if (updateError) throw updateError

      alert('Вы успешно присоединились к семье!')
      setNewFamilyCode('')
      fetchUserData() // Обновляем данные
    } catch (error) {
      alert(`Ошибка: ${error.message}`)
    }
  }

  const leaveFamily = async () => {
    if (!window.confirm('Вы уверены, что хотите покинуть семью?')) {
      return
    }

    try {
      setIsLeavingFamily(true)
      // Убираем создание новой семьи - просто покидаем текущую
      const { error: updateError } = await supabase
        .from('users')
        .update({ family_id: null })
        .eq('id', user.id)

      if (updateError) throw updateError

      alert('Вы покинули семью!')
      fetchUserData() // Обновляем данные
    } catch (error) {
      alert(`Ошибка: ${error.message}`)
    } finally {
      setIsLeavingFamily(false)
    }
  }

  const getInitials = (name) => {
    if (!name) return 'U'
    const parts = name.split(' ')
    return parts.map(p => p[0]).join('').toUpperCase().slice(0, 2)
  }

  if (loading) {
    return (
      <div className="text-center py-8">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-primary-bg">
      <div className="w-full max-w-md sm:max-w-lg lg:max-w-2xl xl:max-w-4xl mx-auto p-4">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-heading text-2xl sm:text-3xl font-bold text-text-black text-center mb-8"
        >
          Профиль семьи
        </motion.h1>

        {family ? (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="card mb-6"
          >
            <div className="flex items-center space-x-3 mb-4">
              <FaUsers className="text-success-green text-xl" />
              <h3 className="text-heading text-xl font-semibold text-text-black">
                Информация о семье
              </h3>
            </div>
            <div className="space-y-3 mb-4">
              <div className="flex items-center space-x-3">
                <FaHome className="text-accent-gray-dark" />
                <p className="text-body text-text-black">
                  <strong>Название:</strong> {family.family_name}
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <FaQrcode className="text-accent-gray-dark" />
                <p className="text-body text-text-black">
                  <strong>Код семьи:</strong>
                  <code className="bg-secondary-bg px-2 py-1 rounded-card border border-accent-gray ml-2">
                    {family.family_id}
                  </code>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 mb-4">
              <motion.button
                onClick={() => setShowQR(true)}
                className="btn btn-primary flex items-center space-x-2"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <FaQrcode className="text-sm" />
                <span>QR-код</span>
              </motion.button>
              <motion.button
                onClick={() => setShowInvitations(true)}
                className="btn btn-success flex items-center space-x-2"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <FaLink className="text-sm" />
                <span>Приглашения</span>
              </motion.button>
            </div>

            <p className="text-body text-sm text-accent-gray-dark mb-4 leading-relaxed">
              Поделитесь этим кодом с членами вашей семьи, чтобы они могли присоединиться.
            </p>

            <motion.button
              onClick={leaveFamily}
              disabled={isLeavingFamily}
              className="btn btn-error flex items-center space-x-2"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <FaSignOutAlt className="text-sm" />
              <span>{isLeavingFamily ? 'Покидаем семью...' : 'Покинуть семью'}</span>
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="card mb-6"
          >
            <div className="flex items-center space-x-3 mb-4">
              <FaUserFriends className="text-accent-gray-dark text-xl" />
              <h3 className="text-heading text-xl font-semibold text-text-black">
                Присоединиться к семье
              </h3>
            </div>

            <div className="space-y-4 mb-4">
              <input
                type="text"
                value={newFamilyCode}
                onChange={(e) => setNewFamilyCode(e.target.value)}
                placeholder="Введите код семьи"
                className="w-full px-4 py-3 border border-accent-gray bg-secondary-bg text-text-black text-body rounded-card focus:outline-none focus:ring-2 focus:ring-success-green focus:border-success-green transition-all duration-200"
              />
              <motion.button
                onClick={joinFamily}
                className="w-full btn btn-success flex items-center justify-center space-x-2"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <FaUserPlus className="text-sm" />
                <span>Присоединиться</span>
              </motion.button>
            </div>

            <p className="text-body text-sm text-accent-gray-dark leading-relaxed">
              Введите код семьи, чтобы присоединиться к существующей семье.
            </p>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card"
        >
          <div className="flex items-center space-x-3 mb-4">
            <FaUsers className="text-success-green text-xl" />
            <h3 className="text-heading text-xl font-semibold text-text-black">
              Члены семьи
            </h3>
          </div>

          {familyMembers.length > 0 ? (
            <div className="space-y-3">
              {familyMembers.map(member => (
                <motion.div
                  key={member.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center justify-between p-3 bg-secondary-bg rounded-card border border-accent-gray"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-success-green rounded-full flex items-center justify-center text-white font-semibold">
                      {getInitials(member.email || 'U')}
                    </div>
                    <div>
                      <p className="text-body font-medium text-text-black">
                        {member.email}
                      </p>
                      <p className="text-body text-sm text-accent-gray-dark">
                        {member.role === 'parent' ? 'Родитель' : 'Ребенок'}
                      </p>
                    </div>
                  </div>
                  {member.phone && (
                    <div className="flex items-center space-x-2 text-body text-sm text-accent-gray-dark">
                      <span>📱</span>
                      <span>{member.phone}</span>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <FaUsers className="text-4xl text-accent-gray-dark mx-auto mb-4" />
              <p className="text-body text-accent-gray-dark">
                В вашей семье пока нет других членов.
              </p>
            </div>
          )}
        </motion.div>

        <QRInvite
          userName={userData?.name || user?.email?.split('@')[0] || 'Пользователь'}
          userAvatar={getInitials(userData?.name || user?.email?.split('@')[0] || 'П')}
          familyBalance={familyBalance}
          familyCode={family?.family_id}
          isOpen={showQR}
          user={user}
          family={family}
          onClose={() => setShowQR(false)}
        />

        {showInvitations && <Invitations />}
      </div>
    </div>
  )
}
