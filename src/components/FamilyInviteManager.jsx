/* Файл: src/components/FamilyInviteManager.jsx */
/* Назначение: Основной менеджер приглашений в семью */
/* Интегрирует все компоненты приглашений в единый интерфейс */

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FaQrcode, FaLink, FaUsers, FaShare, FaCopy, FaCheck } from 'react-icons/fa'
import { supabase } from '../lib/supabase'
import QRInvite from './QRInvite'
import Invitations from './Invitations'

function FamilyInviteManager({ user, family, onClose }) {
  const [activeTab, setActiveTab] = useState('invite')
  const [inviteLink, setInviteLink] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (family?.invite_code) {
      const baseUrl = window.location.origin
      setInviteLink(`${baseUrl}/join/${family.invite_code}`)
    }
  }, [family])

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Ошибка копирования:', err)
    }
  }

  const shareViaWebShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Присоединяйтесь к семье ${family.family_name}`,
          text: `Используйте код приглашения: ${family.invite_code}`,
          url: inviteLink
        })
      } catch (err) {
        console.log('Ошибка шеринга:', err)
      }
    } else {
      copyToClipboard()
    }
  }

  const tabs = [
    {
      id: 'invite',
      label: 'Пригласить',
      icon: <FaUsers />,
      description: 'Пригласить новых членов семьи'
    },
    {
      id: 'qr',
      label: 'QR-код',
      icon: <FaQrcode />,
      description: 'Показать QR-код для быстрого присоединения'
    },
    {
      id: 'link',
      label: 'Ссылка',
      icon: <FaLink />,
      description: 'Получить ссылку приглашения'
    },
    {
      id: 'manage',
      label: 'Управление',
      icon: <FaShare />,
      description: 'Управление отправленными приглашениями'
    }
  ]

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-pixel text-gray-900">Приглашения в семью</h2>
              <p className="text-gray-600 mt-1">
                Семья: <span className="font-semibold">{family?.family_name}</span>
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex space-x-2 overflow-x-auto">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-minecraft-green text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-96">
          <AnimatePresence mode="wait">
            {activeTab === 'invite' && (
              <motion.div
                key="invite"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Пригласить новых членов
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Отправьте приглашение родственникам, чтобы они могли присоединиться к вашей семье.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <motion.button
                      onClick={() => setActiveTab('qr')}
                      className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-minecraft-green hover:bg-minecraft-green/5 transition-colors text-center"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <FaQrcode className="text-3xl text-gray-400 mx-auto mb-2" />
                      <div className="font-semibold text-gray-900">QR-код</div>
                      <div className="text-sm text-gray-600">Быстрое сканирование</div>
                    </motion.button>

                    <motion.button
                      onClick={() => setActiveTab('link')}
                      className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-minecraft-green hover:bg-minecraft-green/5 transition-colors text-center"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <FaLink className="text-3xl text-gray-400 mx-auto mb-2" />
                      <div className="font-semibold text-gray-900">Ссылка</div>
                      <div className="text-sm text-gray-600">Отправить по email</div>
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'qr' && (
              <motion.div
                key="qr"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <QRInvite
                  familyCode={family?.invite_code}
                  userName={user?.email}
                  userAvatar={null}
                  familyBalance={{ stars: 0, money: 0, screen_time: 0 }}
                  isOpen={true}
                  onClose={() => {}}
                  user={user}
                  family={family}
                />
              </motion.div>
            )}

            {activeTab === 'link' && (
              <motion.div
                key="link"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-4"
              >
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Ссылка приглашения
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Поделитесь этой ссылкой с членами семьи, чтобы они могли быстро присоединиться.
                  </p>

                  <div className="flex items-center space-x-2 p-4 bg-gray-50 rounded-lg">
                    <input
                      type="text"
                      value={inviteLink}
                      readOnly
                      className="flex-1 px-3 py-2 bg-white border border-gray-300 rounded-md text-sm font-mono"
                    />
                    <button
                      onClick={copyToClipboard}
                      className={`px-4 py-2 rounded-md transition-colors ${
                        copied
                          ? 'bg-green-500 text-white'
                          : 'bg-minecraft-green text-white hover:bg-green-600'
                      }`}
                    >
                      {copied ? <FaCheck /> : <FaCopy />}
                    </button>
                  </div>

                  <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <h4 className="font-semibold text-blue-900 mb-2">Информация</h4>
                    <ul className="text-sm text-blue-800 space-y-1">
                      <li>• Код приглашения: <strong>{family?.invite_code}</strong></li>
                      <li>• Ссылка действительна бессрочно</li>
                      <li>• Присоединиться могут только новые пользователи</li>
                    </ul>
                  </div>

                  <div className="mt-4 flex space-x-3">
                    <button
                      onClick={shareViaWebShare}
                      className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                    >
                      <FaShare />
                      <span>Поделиться</span>
                    </button>
                    <button
                      onClick={() => setActiveTab('invite')}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                    >
                      Назад
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'manage' && (
              <motion.div
                key="manage"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <Invitations />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  )
}

export default FamilyInviteManager
