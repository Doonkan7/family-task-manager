/*
 * Файл: src/components/QRInvite.jsx
 * Назначение: Полный интерфейс приглашения в семью с отслеживанием
 *
 * Функции:
 * - Отображение информации о пользователе
 * - Разделение приглашений по категориям (Взрослых/Детей)
 * - Генерация ссылок и QR-кодов с записью в БД
 * - Инструкции и кнопка готово
 *
 * Зависимости:
 * - qrcode для генерации QR-кода
 * - framer-motion для анимаций
 * - supabase для записи приглашений
 */

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import QRCode from 'qrcode'
import { supabase } from '../lib/supabase'

export default function QRInvite({ familyCode, userName, userAvatar, familyBalance, isOpen, onClose, user, family }) {
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [activeCategory, setActiveCategory] = useState(null)
  const [inviteLink, setInviteLink] = useState('')
  const [recordedInvitations, setRecordedInvitations] = useState(new Set())

  const generateQRCode = useCallback(async () => {
    if (!familyCode) return

    setLoading(true)
    try {
      const url = await QRCode.toDataURL(`family://invite/${familyCode}`, {
        width: 200,
        margin: 2,
        color: {
          dark: '#1f2937',
          light: '#ffffff'
        }
      })
      setQrDataUrl(url)
    } catch (error) {
      console.error('Ошибка генерации QR-кода:', error)
    } finally {
      setLoading(false)
    }
  }, [familyCode])

  useEffect(() => {
    if (familyCode && isOpen) {
      setInviteLink(`https://familytask.ru/invite/${familyCode}`)
      if (!qrDataUrl) {
        generateQRCode()
      }
    }
  }, [familyCode, isOpen, generateQRCode, qrDataUrl])

  const recordInvitation = async (method, category) => {
    if (!user || !family) return

    const invitationKey = `${method}-${category}`
    if (recordedInvitations.has(invitationKey)) return

    try {
      const { error } = await supabase
        .from('invitations')
        .insert([{
          inviter_id: user.id,
          invitee_email: null, // Для QR приглашений email неизвестен
          family_id: family.family_id,
          invitation_type: category,
          invitation_method: method,
          status: 'generated',
          invitation_link: method === 'link' ? inviteLink : null,
          qr_code_data: method === 'qr' ? qrDataUrl : null
        }])
        .select()
        .single()

      if (error) {
        console.error('Ошибка записи приглашения:', error)
        return
      }

      setRecordedInvitations(prev => new Set([...prev, invitationKey]))
      console.log(`Приглашение записано: ${method} для ${category}`)
    } catch (error) {
      console.error('Ошибка при записи приглашения:', error)
    }
  }

  const copyLink = async (category) => {
    navigator.clipboard.writeText(inviteLink)
    await recordInvitation('link', category)
    alert('Ссылка скопирована!')
  }

  const handleQRClick = async (category) => {
    setActiveCategory(category)
    await recordInvitation('qr', category)
  }

  const downloadQR = () => {
    if (!qrDataUrl) return

    const link = document.createElement('a')
    link.download = `qr-invite-${familyCode}.png`
    link.href = qrDataUrl
    link.click()
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header с информацией о пользователе */}
          <div className="bg-minecraft-green text-white p-4 rounded-t-lg">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center text-lg font-semibold">
                {userAvatar}
              </div>
              <div>
                <p className="font-semibold">{userName}</p>
                <p className="text-sm opacity-90">Баланс семьи: {familyBalance} ⭐</p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            <h3 className="text-xl font-semibold mb-4">Пригласите членов семьи</h3>

            {/* Категории приглашений */}
            <div className="space-y-4 mb-6">
              <div>
                <h4 className="font-medium mb-2">Взрослых</h4>
                <div className="flex space-x-2">
                  <button
                    onClick={() => copyLink('adult')}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    🔗 Ссылка
                  </button>
                  <button
                    onClick={() => handleQRClick('adult')}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    📱 QR-код
                  </button>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-2">Детей</h4>
                <div className="flex space-x-2">
                  <button
                    onClick={() => copyLink('child')}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    🔗 Ссылка
                  </button>
                  <button
                    onClick={() => handleQRClick('child')}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    📱 QR-код
                  </button>
                </div>
              </div>
            </div>

            {/* QR-код для выбранной категории */}
            {activeCategory && (
              <div className="border-t pt-4 mb-4">
                <h4 className="font-medium mb-3">
                  QR-код для {activeCategory === 'adult' ? 'взрослых' : 'детей'}
                </h4>

                {loading ? (
                  <div className="flex items-center justify-center h-48">
                    <div className="animate-spin text-2xl">🔄</div>
                  </div>
                ) : qrDataUrl ? (
                  <div className="text-center">
                    <img
                      src={qrDataUrl}
                      alt="QR-код приглашения"
                      className="mx-auto border rounded-lg mb-3"
                    />
                    <button
                      onClick={downloadQR}
                      className="px-4 py-2 bg-minecraft-green text-white rounded-lg hover:bg-green-600"
                    >
                      💾 Скачать QR
                    </button>
                  </div>
                ) : (
                  <div className="text-center text-red-500 py-8">
                    ❌ Ошибка генерации QR-кода
                  </div>
                )}
              </div>
            )}

            {/* Инструкция */}
            <div className="bg-blue-50 p-4 rounded-lg text-sm text-gray-700 mb-6">
              Перейдя по ссылке или сканируя QR-код с другого устройства, пользователь будет добавлен именно в вашу семью. Найти ссылки для приглашения в семью можно также на главной странице либо в настройках семьи в разделе "Пригласить пользователей".
            </div>
          </div>

          {/* Footer */}
          <div className="border-t p-4 flex justify-end">
            <button
              onClick={onClose}
              className="px-6 py-2 bg-minecraft-green text-white rounded-lg hover:bg-green-600 font-semibold"
            >
              Готово
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
